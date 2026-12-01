// Types et limites des compétences. Partagé entre le site, le formulaire et le serveur.
import type { Localized } from "@/i18n/config";

export const skillCategories = {
  frontend: { fr: "Frontend", en: "Frontend" },
  backend: { fr: "Backend", en: "Backend" },
  language: { fr: "Langage", en: "Language" },
  design: { fr: "Design", en: "Design" },
  tools: { fr: "Outils", en: "Tools" },
} satisfies Record<string, Localized>;

export type CategoryKey = keyof typeof skillCategories;

export function isCategory(value: unknown): value is CategoryKey {
  return typeof value === "string" && Object.hasOwn(skillCategories, value);
}

export type Skill = {
  /** Utilisé dans l'URL : /<langue>/competences/<slug> */
  slug: string;
  name: string;
  category: CategoryKey;
  description: Localized;
};

export const skillLimits = { name: 40, description: 400, title: 60, count: 40 };

export type Heading = { title: string; highlight: string };

/** Ce que le formulaire envoie : une nouvelle compétence n'a pas encore de slug. */
export type SkillsPayload = {
  headings: Localized<Heading>;
  skills: (Omit<Skill, "slug"> & { slug: string | null })[];
};

/** « Vue.js » → « vue-js », « C# » → « c-sharp ». */
export function slugify(name: string, fallback = "competence") {
  return (
    name
      .toLowerCase()
      .replaceAll("#", " sharp ")
      .replaceAll("+", " plus ")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || fallback
  );
}
