import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __agaDb: ReturnType<typeof createDb> | undefined;
}

function dataRoot(): string {
  // Netlify/Lambda: only /tmp is writable (ephemeral). Prefer durable hosts for real data.
  if (process.env.NETLIFY === "true" || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join("/tmp", "aga-dispute-desk");
  }
  return path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
}

function createDb() {
  const env = getEnv();
  const dbPath = path.join(dataRoot(), path.basename(env.DATABASE_PATH));
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  return drizzle(sqlite, { schema });
}

export function getDb() {
  if (!global.__agaDb) {
    global.__agaDb = createDb();
  }
  return global.__agaDb;
}

export type Db = ReturnType<typeof getDb>;
