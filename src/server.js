import path from "node:path";
import fs from "node:fs/promises";
import express from "express";
import cors from "cors";
import multer from "multer";
import JSZip from "jszip";
import { nanoid } from "nanoid";
import { generateEmailHtml } from "./exporter.js";
import { createDefaultProject, validateProject } from "./projectModel.js";
import { findSharedProject, getProject, upsertProject } from "./store.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3000);
const uploadFolder = path.resolve("uploads");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadFolder),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 }
});

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(uploadFolder));
app.use(express.static(path.resolve("public")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/projects", async (req, res) => {
  const title = String(req.body?.title ?? "Nowy newsletter");
  const project = createDefaultProject(title);

  await upsertProject(project);
  res.status(201).json(project);
});

app.get("/api/projects/:id", async (req, res) => {
  const project = await getProject(req.params.id);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  return res.json(project);
});

app.put("/api/projects/:id", async (req, res) => {
  const project = await getProject(req.params.id);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  const incoming = req.body?.project;
  try {
    validateProject(incoming);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }

  const updated = {
    ...incoming,
    id: project.id,
    createdAt: project.createdAt,
    updatedAt: new Date().toISOString(),
    revision: Number(project.revision ?? 0) + 1,
    shares: project.shares ?? [],
    assets: incoming.assets ?? project.assets ?? []
  };

  await upsertProject(updated);
  return res.json(updated);
});

app.post("/api/projects/:id/share", async (req, res) => {
  const project = await getProject(req.params.id);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  const mode = req.body?.mode === "edit" ? "edit" : "view";
  const token = nanoid(12);

  const share = {
    token,
    mode,
    createdAt: new Date().toISOString(),
    revokedAt: null
  };

  const updated = {
    ...project,
    shares: [...(project.shares ?? []), share],
    updatedAt: new Date().toISOString()
  };

  await upsertProject(updated);
  return res.json({ token, mode, url: `/index.html?share=${token}` });
});

app.get("/api/share/:token", async (req, res) => {
  const result = await findSharedProject(req.params.token);
  if (!result) {
    return res.status(404).json({ message: "Share token not found" });
  }

  return res.json({ project: result.project, mode: result.share.mode });
});

app.post("/api/projects/:id/assets", upload.single("asset"), async (req, res) => {
  const project = await getProject(req.params.id);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const asset = {
    id: nanoid(),
    fileName: req.file.originalname,
    storedName: req.file.filename,
    mimeType: req.file.mimetype,
    size: req.file.size,
    url: `/uploads/${req.file.filename}`
  };

  const updated = {
    ...project,
    assets: [...(project.assets ?? []), asset],
    updatedAt: new Date().toISOString()
  };

  await upsertProject(updated);
  return res.status(201).json(asset);
});

app.post("/api/preview-html", (req, res) => {
  const incoming = req.body?.project;
  try {
    validateProject(incoming);
    const html = generateEmailHtml(incoming);
    return res.json({ html });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

app.get("/api/projects/:id/export.zip", async (req, res) => {
  const project = await getProject(req.params.id);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  const zip = new JSZip();
  const html = generateEmailHtml(project);

  zip.file("index.html", html);
  zip.file(
    "manifest.json",
    JSON.stringify(
      {
        projectId: project.id,
        title: project.title,
        revision: project.revision,
        exportedAt: new Date().toISOString()
      },
      null,
      2
    )
  );
  zip.file("project.json", JSON.stringify(project, null, 2));

  const assetsFolder = zip.folder("assets");
  for (const asset of project.assets ?? []) {
    const filePath = path.resolve(uploadFolder, asset.storedName ?? "");
    try {
      const content = await fs.readFile(filePath);
      assetsFolder.file(asset.fileName, content);
    } catch {
      // Missing files are skipped to keep export process resilient.
    }
  }

  const buffer = await zip.generateAsync({ type: "nodebuffer" });

  res.setHeader("Content-Type", "application/zip");
  res.setHeader("Content-Disposition", `attachment; filename="${project.id}.zip"`);
  return res.send(buffer);
});

app.get("*", (_req, res) => {
  res.sendFile(path.resolve("public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Newsletter builder is running on http://localhost:${PORT}`);
});

