import { execFileSync } from "node:child_process";
import pg from "pg";
import { testDatabaseUrl } from "./database-url";

/** Vide la base de test, si elle existe déjà. */
async function emptyDatabase(url: string) {
  const client = new pg.Client({ connectionString: url });
  try {
    await client.connect();
  } catch (error) {
    if ((error as { code?: string }).code === "3D000") return; // pas encore créée
    throw error;
  }
  try {
    await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  } finally {
    await client.end();
  }
}

// Une fois avant tous les tests : repart d'une base vide et applique les
// migrations, comme lors d'une première mise en ligne.
export default async function setup() {
  const url = testDatabaseUrl();
  await emptyDatabase(url);
  execFileSync("npx", ["prisma", "migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: url },
    stdio: "pipe",
  });
}
