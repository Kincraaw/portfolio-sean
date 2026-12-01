import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { config, proxy } from "@/proxy";

const visit = (path: string, headers: Record<string, string> = {}) =>
  proxy(new NextRequest(`http://localhost:3000${path}`, { headers }));

describe("redirection des langues", () => {
  it("suit la langue du navigateur, sinon le français", () => {
    expect(visit("/", { "accept-language": "en-US,en;q=0.9" })?.headers.get("location")).toMatch(/\/en$/);
    expect(visit("/", { "accept-language": "de" })?.headers.get("location")).toMatch(/\/fr$/);
  });

  it("préfère le choix mémorisé", () => {
    const response = visit("/projets/x", { cookie: "NEXT_LOCALE=en", "accept-language": "fr" });
    expect(response?.headers.get("location")).toMatch(/\/en\/projets\/x$/);
  });

  it("ne redirige pas une adresse qui a déjà sa langue", () => {
    expect(visit("/fr/projets/x")).toBeUndefined();
  });

  it("laisse l’admin et l’API en dehors des langues", () => {
    const matcher = new RegExp(`^${config.matcher[0]}$`);
    for (const path of ["/admin", "/admin/cv", "/api/auth/session", "/cv-sean.pdf"])
      expect(matcher.test(path), path).toBe(false);
    for (const path of ["/", "/projets/x", "/administration-fictive"])
      expect(matcher.test(path), path).toBe(true);
  });
});
