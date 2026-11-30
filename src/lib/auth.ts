// Configuration de la connexion (Better Auth).
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { db } from "./db";

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // Personne ne peut créer de compte depuis le site :
    // le compte admin se crée avec `npm run admin:create`.
    disableSignUp: true,
    minPasswordLength: 12,
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    // 5 tentatives de connexion par minute au maximum.
    customRules: { "/sign-in/email": { window: 60, max: 5 } },
  },
  // Doit rester le dernier plugin : il gère les cookies dans les Server Actions.
  plugins: [nextCookies()],
});
