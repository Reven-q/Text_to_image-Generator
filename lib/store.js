import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const dataDirectory = path.join(process.cwd(), "data");
const databasePath = path.join(dataDirectory, "app-db.json");

const defaultDatabase = {
  users: [],
  logs: [],
  generations: []
};

async function ensureDatabase() {
  await mkdir(dataDirectory, { recursive: true });

  try {
    await readFile(databasePath, "utf8");
  } catch {
    await writeFile(databasePath, JSON.stringify(defaultDatabase, null, 2), "utf8");
  }
}

export async function readDatabase() {
  await ensureDatabase();
  const raw = await readFile(databasePath, "utf8");

  try {
    const parsed = JSON.parse(raw);

    return {
      users: parsed.users || [],
      logs: parsed.logs || [],
      generations: parsed.generations || []
    };
  } catch {
    return { ...defaultDatabase };
  }
}

export async function writeDatabase(nextDatabase) {
  await ensureDatabase();
  await writeFile(databasePath, JSON.stringify(nextDatabase, null, 2), "utf8");
}
