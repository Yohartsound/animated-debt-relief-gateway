import { getDb } from "./client";

/** Applies SQL migrations via await getDb() bootstrap (PGlite or Postgres). */
export async function migrate() {
  await getDb();
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, "/")}`) {
  migrate()
    .then(() => console.log("Migration complete"))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
