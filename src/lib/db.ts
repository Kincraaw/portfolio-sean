// Connexion à la base de données (côté serveur uniquement).
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const createClient = () =>
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

// En développement, on réutilise le même client entre deux rechargements,
// sauf si Prisma a été régénéré (nouvelle table) : l'ancien ne la connaît pas.
const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createClient>;
  prismaClass?: typeof PrismaClient;
};

export const db =
  globalForPrisma.prisma && globalForPrisma.prismaClass === PrismaClient
    ? globalForPrisma.prisma
    : createClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
  globalForPrisma.prismaClass = PrismaClient;
}
