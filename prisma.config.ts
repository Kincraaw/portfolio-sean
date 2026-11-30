import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // `??` : `prisma generate` doit fonctionner même sans base configurée.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
