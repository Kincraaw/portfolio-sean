import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { request } from "./request";

export const admin = { email: "admin@example.com", password: "mot-de-passe-de-test-1234" };

/** Crée le compte comme le fait `npm run admin:create`. */
export async function createAdmin() {
  const context = await auth.$context;
  const user = await context.internalAdapter.createUser(
    { email: admin.email, name: "Admin", emailVerified: true },
    { method: "email-password" },
  );
  await context.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await context.password.hash(admin.password),
  });
}

/** Appelle l'API de connexion comme le ferait un navigateur. */
export function callAuth(route: string, body: unknown, ip = "203.0.113.10") {
  return auth.handler(
    new Request(`http://localhost:3000/api/auth/${route}`, {
      method: "POST",
      headers: {
        Origin: "http://localhost:3000",
        "Content-Type": "application/json",
        "X-Forwarded-For": ip,
      },
      body: JSON.stringify(body),
    }),
  );
}

/** Ouvre une vraie session et l'attache à la requête simulée. */
export async function signIn() {
  await db.rateLimit.deleteMany();
  const response = await callAuth("sign-in/email", admin);
  if (!response.ok) throw new Error(`Connexion de test impossible (${response.status})`);
  request.cookie = response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

export const signOut = () => (request.cookie = "");
