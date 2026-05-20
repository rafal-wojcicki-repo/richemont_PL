import { nanoid } from "nanoid";

export const GRID_CONFIG = {
  columns: 12,
  rowHeight: 24,
  gutter: 16,
  width: 600
};

export const BLOCK_LIMITS = {
  minColSpan: 2,
  maxColSpan: GRID_CONFIG.columns,
  minRowSpan: 2,
  maxRowSpan: 16
};

export function createDefaultProject(title = "Nowy newsletter") {
  const now = new Date().toISOString();

  return {
    id: nanoid(),
    title,
    createdAt: now,
    updatedAt: now,
    revision: 1,
    grid: GRID_CONFIG,
    blocks: [
      {
        id: nanoid(),
        type: "hero",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 8,
        props: {
          title: "Naglowek kampanii",
          subtitle: "Twoj opis sekcji hero",
          backgroundColor: "#f8f1eb",
          textColor: "#1f1f1f"
        }
      },
      {
        id: nanoid(),
        type: "button",
        col: 4,
        row: 10,
        colSpan: 6,
        rowSpan: 3,
        props: {
          label: "Sprawdz oferte",
          href: "https://example.com",
          backgroundColor: "#111111",
          textColor: "#ffffff"
        }
      }
    ],
    assets: [],
    shares: []
  };
}

export function validateProject(project) {
  if (!project || typeof project !== "object") {
    throw new Error("Invalid project payload");
  }

  if (!Array.isArray(project.blocks)) {
    throw new Error("Project blocks are required");
  }

  for (const block of project.blocks) {
    if (!block.id || !block.type) {
      throw new Error("Each block requires id and type");
    }

    const isInsideGrid =
      Number.isInteger(block.col) &&
      Number.isInteger(block.row) &&
      Number.isInteger(block.colSpan) &&
      Number.isInteger(block.rowSpan) &&
      block.col >= 1 &&
      block.row >= 1 &&
      block.colSpan >= BLOCK_LIMITS.minColSpan &&
      block.colSpan <= BLOCK_LIMITS.maxColSpan &&
      block.rowSpan >= BLOCK_LIMITS.minRowSpan &&
      block.rowSpan <= BLOCK_LIMITS.maxRowSpan &&
      block.col + block.colSpan - 1 <= GRID_CONFIG.columns;

    if (!isInsideGrid) {
      throw new Error(`Block ${block.id} is out of grid bounds`);
    }
  }
}

