// Lecture et écriture du contenu du site (côté serveur uniquement).
import "server-only";
import { cache } from "react";
import { defaultInterests } from "@/data/interests";
import { education, experiences, type TimelineItem } from "@/data/experience";
import { site } from "@/data/site";
import { defaultProjects } from "@/data/projects";
import { defaultSkills } from "@/data/skills";
import type { Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import type { AboutText } from "./about-fields";
import { db } from "./db";
import { isIcon, type Interest } from "./interest-fields";
import type { ExperiencePayload, SiteSettings, TimelineEntry } from "./settings-fields";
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

type HeadedSection = "skills" | "projects" | "experience" | "cv" | "contact";

export async function getHeading(section: HeadedSection, locale: Locale): Promise<Heading> {
  const saved = process.env.DATABASE_URL
    ? await db.sectionHeading.findUnique({ where: { section_locale: { section, locale } } })
    : null;
  const { title, highlight } = saved ?? dictionaries[locale][section];
  return { title, highlight };
}

export function headingWrites(section: HeadedSection, headings: SkillsPayload["headings"]) {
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

const fromCode = (item: TimelineItem): TimelineEntry => ({
  title: item.title,
  place: item.place,
  period: item.period,
  details: {
    fr: (item.details?.fr ?? []).join("\n"),
    en: (item.details?.en ?? []).join("\n"),
  },
});

export const getTimeline = cache(async () => {
  if (!process.env.DATABASE_URL)
    return { jobs: experiences.map(fromCode), education: education.map(fromCode) };

  const rows = await db.timelineEntry.findMany({ orderBy: { position: "asc" } });
  const pick = (kind: string): TimelineEntry[] =>
    rows
      .filter((row) => row.kind === kind)
      .map((row) => ({
        title: { fr: row.titleFr, en: row.titleEn },
        place: { fr: row.placeFr, en: row.placeEn },
        period: { fr: row.periodFr, en: row.periodEn },
        details: { fr: row.detailsFr, en: row.detailsEn },
      }));

  return { jobs: pick("job"), education: pick("education") };
});

export async function saveExperienceSection({ headings, jobs, education }: ExperiencePayload) {
  const rows = (kind: string, list: TimelineEntry[]) =>
    list.map((entry, position) => ({
      kind,
      position,
      titleFr: entry.title.fr,
      titleEn: entry.title.en,
      placeFr: entry.place.fr,
      placeEn: entry.place.en,
      periodFr: entry.period.fr,
      periodEn: entry.period.en,
      detailsFr: entry.details.fr,
      detailsEn: entry.details.en,
    }));

  // La liste est remplacée en entier, dans une seule transaction.
  await db.$transaction([
    db.timelineEntry.deleteMany(),
    db.timelineEntry.createMany({
      data: [...rows("job", jobs), ...rows("education", education)],
    }),
    ...headingWrites("experience", headings),
  ]);
}

/** Réglages enregistrés dans l'admin, sinon ceux du code. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const row = process.env.DATABASE_URL
    ? await db.siteSettings.findUnique({ where: { id: "site" } })
    : null;

  const { fr, en } = dictionaries;
  if (!row)
    return {
      email: site.email,
      githubUsername: site.socials.github.username,
      cvFile: "",
      cvIntro: { fr: fr.cv.intro, en: en.cv.intro },
      contactIntro: { fr: fr.contact.intro, en: en.contact.intro },
      subjects: { fr: fr.contact.form.subjects, en: en.contact.form.subjects },
      description: { fr: fr.meta.description, en: en.meta.description },
    };

  return {
    email: row.email,
    githubUsername: row.githubUsername,
    cvFile: row.cvFile,
    cvIntro: { fr: row.cvIntroFr, en: row.cvIntroEn },
    contactIntro: { fr: row.contactIntroFr, en: row.contactIntroEn },
    subjects: { fr: row.subjectsFr, en: row.subjectsEn },
    description: { fr: row.descriptionFr, en: row.descriptionEn },
  };
});

/** Enregistre une partie des réglages, sans toucher au reste. */
export async function settingsWrite(change: Partial<SiteSettings>) {
  const next = { ...(await getSettings()), ...change };
  const data = {
    email: next.email,
    githubUsername: next.githubUsername,
    cvFile: next.cvFile,
    cvIntroFr: next.cvIntro.fr,
    cvIntroEn: next.cvIntro.en,
    contactIntroFr: next.contactIntro.fr,
    contactIntroEn: next.contactIntro.en,
    subjectsFr: next.subjects.fr,
    subjectsEn: next.subjects.en,
    descriptionFr: next.description.fr,
    descriptionEn: next.description.en,
  };
  // Enveloppé dans un objet : l'écriture ne part qu'avec la transaction.
  return {
    query: db.siteSettings.upsert({ where: { id: "site" }, create: { id: "site", ...data }, update: data }),
  };
}

export const getInterests = cache(async (): Promise<Interest[]> => {
  if (!process.env.DATABASE_URL) return defaultInterests;

  const rows = await db.interest.findMany({ orderBy: { position: "asc" } });
  return rows.map((row) => ({
    label: { fr: row.labelFr, en: row.labelEn },
    icon: isIcon(row.icon) ? row.icon : "globe",
  }));
});

export async function saveInterests(list: Interest[]) {
  await db.$transaction([
    db.interest.deleteMany(),
    db.interest.createMany({
      data: list.map(({ label, icon }, position) => ({
        labelFr: label.fr,
        labelEn: label.en,
        icon,
        position,
      })),
    }),
  ]);
}
