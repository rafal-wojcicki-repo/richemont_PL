import fs from "node:fs/promises";
import path from "node:path";

const DB_PATH = path.resolve("data", "projects.json");

async function ensureDb() {
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify({ projects: [] }, null, 2), "utf8");
  }
}

export async function readProjects() {
  await ensureDb();
  const raw = await fs.readFile(DB_PATH, "utf8");
  return JSON.parse(raw);
}

export async function writeProjects(data) {
  await ensureDb();
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

export async function upsertProject(project) {
  const db = await readProjects();
  const existingIndex = db.projects.findIndex((entry) => entry.id === project.id);

  if (existingIndex === -1) {
    db.projects.push(project);
  } else {
    db.projects[existingIndex] = project;
  }

  await writeProjects(db);
  return project;
}

export async function getProject(projectId) {
  const db = await readProjects();
  return db.projects.find((entry) => entry.id === projectId) ?? null;
}

export async function findSharedProject(token) {
  const db = await readProjects();

  for (const project of db.projects) {
    const share = (project.shares ?? []).find((item) => item.token === token && !item.revokedAt);
    if (share) {
      return { project, share };
    }
  }

  return null;
}

