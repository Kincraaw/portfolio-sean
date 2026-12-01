import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { testDatabaseUrl } from "./database-url";

/** Remet la base de test à l'état d'une installation neuve. */
export async function resetDatabase() {
  const folder = path.join(process.env.PROJECT_ROOT!, "prisma/migrations");
  const client = new pg.Client({ connectionString: testDatabaseUrl() });
  await client.connect();
  try {
    await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
    for (const name of readdirSync(folder).sort()) {
      if (name.endsWith(".toml")) continue;
      await client.query(readFileSync(path.join(folder, name, "migration.sql"), "utf8"));
    }
  } finally {
    await client.end();
  }
}
