import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import postgres from "postgres";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

type AppDb =
  | ReturnType<typeof drizzlePg<typeof schema>>
  | ReturnType<typeof drizzlePglite<typeof schema>>;

declare global {
  // eslint-disable-next-line no-var
  var __agaDbPromise: Promise<AppDb> | undefined;
}

async function applyMigrations(execSql: (sql: string) => Promise<void>) {
  const dir = path.join(process.cwd(), "migrations");
  if (!fs.existsSync(dir)) return;
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    const sqlText = fs.readFileSync(path.join(dir, file), "utf8");
    await execSql(sqlText);
  }
}

async function createDb(): Promise<AppDb> {
  const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";

  if (databaseUrl) {
    // Supabase transaction pooler requires prepare: false
    // https://supabase.com/docs/guides/database/drizzle
    const client = postgres(databaseUrl, { prepare: false, max: 5 });
    await applyMigrations(async (sqlText) => {
      await client.unsafe(sqlText);
    });
    return drizzlePg(client, { schema });
  }

  // Tests: in-memory (parallel vitest workers). Dev/seed/start: file-backed shared DB.
  const useMemory =
    process.env.NODE_ENV === "test" ||
    process.env.VITEST === "true" ||
    process.env.PGLITE_MEMORY === "1";
  const pglite = useMemory
    ? new PGlite()
    : new PGlite((() => {
        const dataDir = path.join(process.cwd(), "data", "pglite");
        fs.mkdirSync(path.dirname(dataDir), { recursive: true });
        return dataDir;
      })());
  await applyMigrations(async (sqlText) => {
    await pglite.exec(sqlText);
  });
  return drizzlePglite(pglite, { schema });
}

export async function getDb(): Promise<AppDb> {
  if (!global.__agaDbPromise) {
    global.__agaDbPromise = createDb().catch((err) => {
      global.__agaDbPromise = undefined;
      throw err;
    });
  }
  return global.__agaDbPromise;
}

export type Db = AppDb;
