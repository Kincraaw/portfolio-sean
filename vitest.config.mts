import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("./src"),
      // « server-only » est fourni par Next.js : vide pendant les tests.
      "server-only": path("./tests/helpers/empty.ts"),
    },
  },
  test: {
    environment: "node",
    globalSetup: ["./tests/helpers/global-setup.ts"],
    setupFiles: ["./tests/helpers/setup.ts"],
    // Les fichiers partagent la base de test : ils passent l'un après l'autre.
    fileParallelism: false,
    testTimeout: 20_000,
    coverage: {
      provider: "v8",
      // Tout le code compte, même celui qu'aucun test n'importe.
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/generated/**"],
      reporter: ["text", "html", "json-summary"],
      thresholds: {
        // Minimum exigé sur le code serveur (accès, enregistrements, fichiers).
        // L'interface n'est pas encore testée : aucun seuil global.
        "{src/lib/**,src/app/api/**,src/app/admin/**/actions.ts,src/app/sitemap.ts,src/proxy.ts}": {
          lines: 90,
          branches: 80,
          functions: 90,
        },
      },
    },
  },
});
