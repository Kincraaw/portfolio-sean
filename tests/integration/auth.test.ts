import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { logout } from "@/app/admin/actions";
import { db } from "@/lib/db";
import { getSession, requireAdmin } from "@/lib/session";
import { admin, callAuth, createAdmin, signIn, signOut } from "../helpers/auth";
import { resetDatabase } from "../helpers/db";
import { request } from "../helpers/request";

beforeAll(async () => {
  await resetDatabase();
  await createAdmin();
});

beforeEach(async () => {
  signOut();
  await db.rateLimit.deleteMany();
});

describe("connexion", () => {
  it("refuse l’inscription publique", async () => {
    const response = await callAuth("sign-up/email", {
      email: "intrus@example.com",
      password: "un-mot-de-passe-long",
      name: "Intrus",
    });
    expect(response.ok).toBe(false);
    expect(await db.user.count()).toBe(1);
  });

  it("n’enregistre jamais le mot de passe en clair", async () => {
    const account = await db.account.findFirstOrThrow();
    expect(account.password).toBeTruthy();
    expect(account.password).not.toContain(admin.password);
  });

  it("refuse un mauvais mot de passe", async () => {
    const response = await callAuth("sign-in/email", { ...admin, password: "mauvais-mot-de-passe" });
    expect(response.status).toBe(401);
    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it("bloque après 5 tentatives en une minute", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++)
      statuses.push(
        (await callAuth("sign-in/email", { ...admin, password: "mauvais-mot-de-passe" })).status,
      );
    expect(statuses).toEqual([401, 401, 401, 401, 401, 429, 429]);
  });

  it("donne un cookie protégé (HttpOnly, SameSite)", async () => {
    const response = await callAuth("sign-in/email", admin);
    const cookie = response.headers.getSetCookie().join(";");
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
  });
});

describe("protection des pages", () => {
  it("renvoie à la connexion sans session ou avec un faux cookie", async () => {
    await expect(requireAdmin()).rejects.toThrow("REDIRECT:/admin/login");
    request.cookie = "better-auth.session_token=faux";
    expect(await getSession()).toBeNull();
  });

  it("accepte une vraie session, puis la détruit à la déconnexion", async () => {
    await signIn();
    expect((await requireAdmin()).user.email).toBe(admin.email);

    const before = await db.session.count();
    await expect(logout()).rejects.toThrow("REDIRECT:/admin/login");
    expect(await db.session.count()).toBe(before - 1);
    // L'ancien cookie ne vaut plus rien.
    await expect(requireAdmin()).rejects.toThrow("REDIRECT:/admin/login");
  });

  it("refuse une session expirée", async () => {
    await signIn();
    await db.session.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    await expect(requireAdmin()).rejects.toThrow("REDIRECT:/admin/login");
  });
});
