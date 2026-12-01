import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, vi } from "vitest";
import { testDatabaseUrl } from "./database-url";
import { request } from "./request";

process.env.DATABASE_URL = testDatabaseUrl();
process.env.BETTER_AUTH_SECRET = randomBytes(32).toString("base64");
process.env.BETTER_AUTH_URL = "http://localhost:3000";
// Le stockage en ligne n'est jamais contacté par les tests.
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.BLOB_STORE_ID;
delete process.env.VERCEL;

// Les fichiers envoyés par les tests vont dans un dossier temporaire,
// pas dans ton dossier uploads/.
const root = process.cwd();
const sandbox = mkdtempSync(path.join(tmpdir(), "portfolio-test-"));
vi.spyOn(process, "cwd").mockReturnValue(sandbox);
process.env.PROJECT_ROOT = root;
afterAll(() => rmSync(sandbox, { recursive: true, force: true }));

// Fonctions de Next.js qui n'existent que pendant une vraie requête.
vi.mock("next/headers", () => ({
  headers: async () => new Headers(request.cookie ? { cookie: request.cookie } : {}),
  cookies: async () => ({ set: () => {}, get: () => undefined }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
