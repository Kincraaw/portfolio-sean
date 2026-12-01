// Enregistrements de l'admin : validations et effet sur le contenu lu par le site.
import { revalidatePath } from "next/cache";
import { beforeAll, describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { updateAbout } from "@/app/admin/a-propos/actions";
import { updateHero } from "@/app/admin/actions";
import { saveSkills } from "@/app/admin/competences/actions";
import { saveContact } from "@/app/admin/contact/actions";
import { updateInterests } from "@/app/admin/interets/actions";
import { saveExperience } from "@/app/admin/parcours/actions";
import { saveDescription } from "@/app/admin/referencement/actions";
import { aboutFields } from "@/lib/about-fields";
import {
  getAboutText,
  getHeading,
  getHeroText,
  getInterests,
  getSettings,
  getSkills,
  getTimeline,
} from "@/lib/content";
import { db } from "@/lib/db";
import { heroFields } from "@/lib/hero-fields";
import type { Interest } from "@/lib/interest-fields";
import { createAdmin, signIn } from "../helpers/auth";
import { resetDatabase } from "../helpers/db";

beforeAll(async () => {
  await resetDatabase();
  await createAdmin();
  await signIn();
});

const idle = { ok: false, message: "" };
const both = (value: string) => ({ fr: `${value} FR`, en: `${value} EN` });
const headings = { fr: { title: "Titre", highlight: "fr" }, en: { title: "Title", highlight: "en" } };

describe("contenu de départ", () => {
  it("est installé par les migrations", async () => {
    expect(await getSkills()).toHaveLength(11);
    expect(await getInterests()).toHaveLength(3);
    const { jobs, education } = await getTimeline();
    expect([jobs.length, education.length]).toEqual([3, 2]);
    expect(await db.project.count()).toBe(3);
  });
});

describe("haut de page", () => {
  const form = (change: Record<string, string> = {}) => {
    const data = new FormData();
    for (const locale of ["fr", "en"])
      for (const { name } of heroFields)
        data.set(`${locale}.${name}`, change[`${locale}.${name}`] ?? `${name} ${locale}`);
    return data;
  };

  it("refuse un champ obligatoire vide ou trop long", async () => {
    expect((await updateHero(idle, form({ "en.intro": " " }))).message).toContain("obligatoire");
    expect((await updateHero(idle, form({ "fr.availability": "x".repeat(81) }))).ok).toBe(false);
    expect(await db.heroContent.count()).toBe(0);
  });

  it("refuse un formulaire incomplet", async () => {
    expect((await updateHero(idle, new FormData())).message).toContain("champ manquant");
  });

  it("enregistre les deux langues et régénère les pages", async () => {
    expect((await updateHero(idle, form())).ok).toBe(true);
    expect((await getHeroText("en")).intro).toBe("intro en");
    expect(revalidatePath).toHaveBeenCalledWith("/[lang]", "page");
    expect(revalidatePath).toHaveBeenCalledWith("/opengraph-image");
  });
});

describe("à propos", () => {
  const form = (lists: Record<"fr" | "en", string[]>, title = "Titre") => {
    const data = new FormData();
    for (const locale of ["fr", "en"] as const) {
      for (const { name } of aboutFields)
        data.set(`${locale}.${name}`, name === "title" ? title : `${name} ${locale}`);
      for (const item of lists[locale]) data.append(`${locale}.qualities`, item);
    }
    return data;
  };

  it("refuse des listes incohérentes ou des éléments vides", async () => {
    expect((await updateAbout(idle, form({ fr: ["a", "b"], en: ["a"] }))).message).toContain("même longueur");
    expect((await updateAbout(idle, form({ fr: [" "], en: ["a"] }))).message).toContain("vide");
    expect((await updateAbout(idle, form({ fr: Array(11).fill("a"), en: [] }))).ok).toBe(false);
    expect((await updateAbout(idle, form({ fr: [], en: [] }, ""))).ok).toBe(false);
    expect(await db.aboutContent.count()).toBe(0);
  });

  it("enregistre les textes et les listes", async () => {
    expect((await updateAbout(idle, form({ fr: ["Curieux"], en: ["Curious"] }))).ok).toBe(true);
    expect((await getAboutText("en")).qualities).toEqual(["Curious"]);
  });
});

describe("compétences", () => {
  it("bloque la suppression d’une compétence utilisée par un projet", async () => {
    const skills = (await getSkills()).filter((skill) => skill.slug !== "react");
    const result = await saveSkills({ headings, skills });
    expect(result.message).toContain("ne peut pas être supprimée");
    expect(await db.skill.count()).toBe(11);
  });

  it("refuse les doublons, catégories et adresses inventées", async () => {
    const skills = await getSkills();
    const cases = [
      [...skills, { ...skills[0], slug: null }],
      [{ ...skills[0], category: "constructor" as never }, ...skills.slice(1)],
      [...skills, { ...skills[0], name: "Autre", slug: "inventee" }],
      [{ ...skills[0], name: "" }, ...skills.slice(1)],
    ];
    for (const list of cases) expect((await saveSkills({ headings, skills: list })).ok).toBe(false);
    expect(await getHeading("skills", "fr")).not.toEqual(headings.fr);
  });

  it("garde l’adresse après renommage et en crée une unique", async () => {
    const skills = (await getSkills()).map((skill) =>
      skill.slug === "react" ? { ...skill, name: "React 19" } : skill,
    );
    const added = { slug: null, name: "React.js", category: "frontend" as const, description: both("d") };
    const result = await saveSkills({ headings, skills: [...skills, added] });

    expect(result).toMatchObject({ ok: true });
    expect(result.ok && result.slugs.at(-1)).toBe("react-js");
    expect((await db.skill.findUniqueOrThrow({ where: { slug: "react" } })).name).toBe("React 19");
    expect(await getHeading("skills", "en")).toEqual(headings.en);
    expect((await sitemap()).some((page) => page.url.endsWith("/fr/competences/react-js"))).toBe(true);
  });
});

describe("parcours", () => {
  const entry = { title: both("poste"), place: both("lieu"), period: both("2026"), details: { fr: "", en: "" } };

  it("ne perd rien si un élément est invalide", async () => {
    const bad = { ...entry, place: { fr: "x", en: "" } };
    expect((await saveExperience({ headings, jobs: [bad], education: [] })).ok).toBe(false);
    expect(await db.timelineEntry.count()).toBe(5);
  });

  it("remplace la liste", async () => {
    expect((await saveExperience({ headings, jobs: [entry], education: [] })).ok).toBe(true);
    expect((await getTimeline()).jobs).toEqual([entry]);
    expect((await getTimeline()).education).toEqual([]);
  });
});

describe("contact et référencement", () => {
  const contact = {
    headings,
    intro: both("intro"),
    subjects: { fr: ["Sujet"], en: ["Subject"] },
    email: "contact@example.com",
    githubUsername: "octocat",
  };

  it.each([
    ["email piégé", { email: "a@b.com?cc=c@d.com" }],
    ["adresse GitHub complète", { githubUsername: "https://evil.example" }],
    ["sujets en nombre différent", { subjects: { fr: ["a", "b"], en: ["a"] } }],
    ["sujet en double", { subjects: { fr: ["a", "a"], en: ["a", "b"] } }],
    ["aucun sujet", { subjects: { fr: [], en: [] } }],
  ])("refuse : %s", async (_label, change) => {
    expect((await saveContact({ ...contact, ...change })).ok).toBe(false);
    expect(await db.siteSettings.count()).toBe(0);
  });

  it("une section des réglages n’écrase pas les autres", async () => {
    expect((await saveContact(contact)).ok).toBe(true);
    expect((await saveDescription(both("description"))).ok).toBe(true);
    const settings = await getSettings();
    expect(settings.email).toBe(contact.email);
    expect(settings.description.en).toBe("description EN");
    expect((await saveDescription({ fr: "a", en: "" })).ok).toBe(false);
  });
});

describe("centres d’intérêt", () => {
  const list = (n: number): Interest[] =>
    Array.from({ length: n }, (_, i) => ({ label: both(`${i}`), icon: "music" }));

  it("accepte de 1 à 6 éléments avec une icône connue", async () => {
    for (const bad of [list(0), list(7), [{ ...list(1)[0], icon: "constructor" as never }]])
      expect((await updateInterests(bad)).ok).toBe(false);
    expect(await db.interest.count()).toBe(3);

    expect((await updateInterests(list(6))).ok).toBe(true);
    expect(await getInterests()).toEqual(list(6));
  });
});

describe("texte hostile", () => {
  it("est enregistré comme du simple texte (pas d’injection SQL)", async () => {
    const attack = "'; DROP TABLE skill; --";
    expect((await saveDescription({ fr: attack, en: attack })).ok).toBe(true);
    expect((await getSettings()).description.fr).toBe(attack);
    expect(await db.skill.count()).toBeGreaterThan(0);
  });
});
