"use server";

import { revalidatePath } from "next/cache";
import { projects } from "@/data/projects";
import { locales } from "@/i18n/config";
import { getSkills, saveSkillsSection } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import {
  isCategory,
  skillLimits,
  slugify,
  type Skill,
  type SkillsPayload,
} from "@/lib/skill-fields";

export type SkillsResult =
  | { ok: true; message: string; slugs: string[] }
  | { ok: false; message: string };

const fail = (message: string): SkillsResult => ({ ok: false, message });

/** Texte nettoyé, ou null si la valeur n'est pas un texte acceptable. */
function clean(value: unknown, max: number, required = true) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return (required && !text) || text.length > max ? null : text;
}

// Le contenu reçu vient du navigateur : tout est vérifié ici.
export async function saveSkills(payload: SkillsPayload): Promise<SkillsResult> {
  await requireAdmin();

  const headings = {} as SkillsPayload["headings"];
  for (const locale of locales) {
    const title = clean(payload?.headings?.[locale]?.title, skillLimits.title);
    const highlight = clean(payload?.headings?.[locale]?.highlight, skillLimits.title, false);
    if (title === null || highlight === null)
      return fail(`Titre ${locale.toUpperCase()} : obligatoire, ${skillLimits.title} caractères maximum.`);
    headings[locale] = { title, highlight };
  }

  if (!Array.isArray(payload.skills) || payload.skills.length > skillLimits.count)
    return fail(`${skillLimits.count} compétences maximum.`);

  const existing = await getSkills();
  const known = new Set(existing.map((skill) => skill.slug));
  const kept = new Set<string>();
  const names = new Set<string>();
  const list: (Omit<Skill, "slug"> & { slug: string | null })[] = [];

  for (const [index, item] of payload.skills.entries()) {
    const name = clean(item?.name, skillLimits.name);
    const where = `Compétence ${index + 1}${name ? ` (${name})` : ""}`;
    if (name === null) return fail(`${where} : le nom est obligatoire (${skillLimits.name} caractères maximum).`);
    if (names.has(name.toLowerCase())) return fail(`${where} : ce nom est utilisé deux fois.`);
    names.add(name.toLowerCase());

    if (!isCategory(item.category)) return fail(`${where} : catégorie inconnue.`);

    const fr = clean(item.description?.fr, skillLimits.description);
    const en = clean(item.description?.en, skillLimits.description);
    if (fr === null || en === null)
      return fail(`${where} : les deux descriptions sont obligatoires (${skillLimits.description} caractères maximum).`);

    if (item.slug !== null) {
      if (!known.has(item.slug) || kept.has(item.slug))
        return fail(`${where} : liste périmée, rechargez la page.`);
      kept.add(item.slug);
    }

    list.push({ slug: item.slug, name, category: item.category, description: { fr, en } });
  }

  // Une compétence utilisée par un projet ne peut pas être supprimée.
  for (const skill of existing) {
    if (kept.has(skill.slug)) continue;
    const used = projects.filter((project) => project.skills.includes(skill.slug));
    if (used.length > 0)
      return fail(
        `« ${skill.name} » ne peut pas être supprimée : utilisée par ${used.map((p) => p.title.fr).join(", ")}.`,
      );
  }

  // Adresse des nouvelles compétences : tirée du nom, unique, puis définitive.
  const taken = new Set(kept);
  const saved: Skill[] = list.map((skill) => {
    if (skill.slug !== null) return { ...skill, slug: skill.slug };
    const base = slugify(skill.name);
    let slug = base;
    for (let n = 2; taken.has(slug) || known.has(slug); n++) slug = `${base}-${n}`;
    taken.add(slug);
    return { ...skill, slug };
  });

  try {
    await saveSkillsSection(headings, saved);
  } catch (cause) {
    console.error("Enregistrement des compétences impossible", cause);
    return fail("L’enregistrement a échoué. Réessayez.");
  }

  // Accueil, pages des compétences, badges des projets et plan du site.
  revalidatePath("/[lang]", "layout");
  revalidatePath("/sitemap.xml");

  return { ok: true, message: "Modifications enregistrées.", slugs: saved.map((s) => s.slug) };
}
