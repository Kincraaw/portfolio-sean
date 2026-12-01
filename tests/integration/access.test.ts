// Garde-fou : aucune action de l'admin ne doit fonctionner sans connexion.
import { readdirSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { resetDatabase } from "../helpers/db";
import { signOut } from "../helpers/auth";

beforeAll(async () => {
  await resetDatabase();
  signOut();
});

// La déconnexion est la seule action utilisable sans session.
const publicActions = ["logout"];

const modules = import.meta.glob<Record<string, unknown>>("../../src/app/admin/**/actions.ts");

describe("actions de l’admin sans connexion", () => {
  it("couvre tous les fichiers d’actions", () => {
    const folder = path.join(process.env.PROJECT_ROOT!, "src/app/admin");
    const files = readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((file) =>
      file.endsWith("actions.ts"),
    );
    expect(Object.keys(modules)).toHaveLength(files.length);
  });

  it("redirige chaque action vers la connexion, avant de lire les données", async () => {
    let checked = 0;
    for (const [file, load] of Object.entries(modules)) {
      for (const [name, action] of Object.entries(await load())) {
        if (typeof action !== "function" || publicActions.includes(name)) continue;
        await expect(action(undefined, undefined), `${file} → ${name}`).rejects.toThrow(
          "REDIRECT:/admin/login",
        );
        checked++;
      }
    }
    // Si une action disparaît ou apparaît, ce nombre doit être revu.
    expect(checked).toBe(11);
  });
});
