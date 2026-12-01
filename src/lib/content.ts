// Lecture et écriture du contenu du site (côté serveur uniquement).
import "server-only";
import { cache } from "react";
import { site } from "@/data/site";
import { defaultProjects } from "@/data/projects";
import { defaultSkills } from "@/data/skills";
import type { Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import type { AboutText } from "./about-fields";
import { db } from "./db";
import { heroFields, type HeroText } from "./hero-fields";
import type { Project, ProjectsPayload } from "./project-fields";
import {
  isCategory,
  type Heading,
  type Skill,
  type SkillsPayload,
} from "./skill-fields";

function pickHeroText(source: HeroText): HeroText {
  return Object.fromEntries(
    heroFields.map(({ name }) => [name, source[name]]),
  ) as HeroText;
}

/**
 * Textes enregistrés dans l'admin, sinon ceux du code.
 * Si une base est configurée mais injoignable, l'erreur remonte volontairement :
 * mieux vaut ça que republier en silence d'anciens textes.
 */
export async function getHeroText(locale: Locale): Promise<HeroText> {
  const saved = process.env.DATABASE_URL
    ? await db.heroContent.findUnique({ where: { locale } })
    : null;

  return pickHeroText(saved ?? dictionaries[locale].hero);
}

export async function saveHeroTexts(texts: Record<Locale, HeroText>) {
  // Les deux langues sont enregistrées ensemble, ou pas du tout.
  await db.$transaction(
    Object.entries(texts).map(([locale, text]) =>
      db.heroContent.upsert({
        where: { locale },
        create: { locale, ...text },
        update: text,
      }),
    ),
  );
}

export async function getAboutText(locale: Locale): Promise<AboutText> {
  const saved = process.env.DATABASE_URL
    ? await db.aboutContent.findUnique({ where: { locale } })
    : null;

  if (saved) {
    const { title, highlight, p1, p2, p3, region, qualities, languages } = saved;
    return { title, highlight, p1, p2, p3, region, qualities, languages };
  }

  // Textes du code, tant que rien n'est enregistré.
  const { about } = dictionaries[locale];
  return {
    title: about.title,
    highlight: about.highlight,
    p1: about.p1,
    p2: about.p2,
    p3: `${about.p3Before}**${about.p3Strong}**${about.p3After}`,
    region: about.region,
    qualities: site.qualities[locale],
    languages: site.languages[locale],
  };
}

export async function saveAboutTexts(texts: Record<Locale, AboutText>) {
  await db.$transaction(
    Object.entries(texts).map(([locale, text]) =>
      db.aboutContent.upsert({
        where: { locale },
        create: { locale, ...text },
        update: text,
      }),
    ),
  );
}

/** Compétences dans l'ordre choisi dans l'admin (une seule lecture par affichage). */
export const getSkills = cache(async (): Promise<Skill[]> => {
  if (!process.env.DATABASE_URL) return defaultSkills;

  const rows = await db.skill.findMany({ orderBy: { position: "asc" } });
  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    category: isCategory(row.category) ? row.category : "tools",
    description: { fr: row.descriptionFr, en: row.descriptionEn },
  }));
});

type HeadedSection = "skills" | "projects";

export async function getHeading(section: HeadedSection, locale: Locale): Promise<Heading> {
  const saved = process.env.DATABASE_URL
    ? await db.sectionHeading.findUnique({ where: { section_locale: { section, locale } } })
    : null;
  const { title, highlight } = saved ?? dictionaries[locale][section];
  return { title, highlight };
}

function headingWrites(section: HeadedSection, headings: SkillsPayload["headings"]) {
  return Object.entries(headings).map(([locale, heading]) =>
    db.sectionHeading.upsert({
      where: { section_locale: { section, locale } },
      create: { section, locale, ...heading },
      update: heading,
    }),
  );
}

/** Remplace la liste (ajouts, modifications, suppressions, ordre) et le titre. */
export async function saveSkillsSection(
  headings: SkillsPayload["headings"],
  list: Skill[],
) {
  await db.$transaction([
    db.skill.deleteMany({ where: { slug: { notIn: list.map((skill) => skill.slug) } } }),
    ...list.map(({ slug, name, category, description }, position) => {
      const data = {
        name,
        category,
        descriptionFr: description.fr,
        descriptionEn: description.en,
        position,
      };
      return db.skill.upsert({ where: { slug }, create: { slug, ...data }, update: data });
    }),
    ...headingWrites("skills", headings),
  ]);
}

/** Projets dans l'ordre choisi dans l'admin (une seule lecture par affichage). */
export const getProjects = cache(async (): Promise<Project[]> => {
  if (!process.env.DATABASE_URL) return defaultProjects;

  const rows = await db.project.findMany({ orderBy: { position: "asc" } });
  return rows.map((row) => ({
    slug: row.slug,
    title: { fr: row.titleFr, en: row.titleEn },
    context: { fr: row.contextFr, en: row.contextEn },
    period: row.period,
    summary: { fr: row.summaryFr, en: row.summaryEn },
    description: { fr: row.descriptionFr, en: row.descriptionEn },
    skills: row.skills,
    github: row.github,
    demo: row.demo,
    image: row.image,
  }));
});

export async function saveProjectsSection(
  headings: ProjectsPayload["headings"],
  list: Project[],
) {
  await db.$transaction([
    db.project.deleteMany({ where: { slug: { notIn: list.map((p) => p.slug) } } }),
    ...list.map((project, position) => {
      const { slug, title, context, summary, description, ...rest } = project;
      const data = {
        ...rest,
        titleFr: title.fr,
        titleEn: title.en,
        contextFr: context.fr,
        contextEn: context.en,
        summaryFr: summary.fr,
        summaryEn: summary.en,
        descriptionFr: description.fr,
        descriptionEn: description.en,
        position,
      };
      return db.project.upsert({ where: { slug }, create: { slug, ...data }, update: data });
    }),
    ...headingWrites("projects", headings),
  ]);
}
