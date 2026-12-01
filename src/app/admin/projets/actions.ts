"use server";

import { revalidatePath } from "next/cache";
import { locales, type Localized } from "@/i18n/config";
import { getProjects, getSkills, saveProjectsSection } from "@/lib/content";
import { imageNamePattern, maxFileBytes } from "@/lib/files";
import {
  projectLimits,
  projectLinks,
  projectTexts,
  type Project,
  type ProjectsPayload,
} from "@/lib/project-fields";
import { requireAdmin } from "@/lib/session";
import { slugify } from "@/lib/skill-fields";
import { deleteFile, detectType, readStoredFile, saveFile } from "@/lib/storage";
import { clean, cleanHeadings } from "@/lib/validation";

export type ImageResult = { ok: true; name: string } | { ok: false; message: string };

export async function uploadImage(formData: FormData): Promise<ImageResult> {
  await requireAdmin();

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Aucun fichier reçu." };
  if (file.size > maxFileBytes) return { ok: false, message: "Image trop lourde : 4 Mo maximum." };

  const data = Buffer.from(await file.arrayBuffer());
  const extension = detectType(data);
  if (!extension || extension === "pdf") return { ok: false, message: "Format refusé : PNG, JPEG ou WebP uniquement." };

  try {
    return { ok: true, name: await saveFile(data, extension) };
  } catch (cause) {
    console.error("Envoi d’image impossible", cause);
    return { ok: false, message: "L’envoi a échoué. Réessayez." };
  }
}

export type ProjectsResult =
  | { ok: true; message: string; slugs: string[] }
  | { ok: false; message: string };

const fail = (message: string): ProjectsResult => ({ ok: false, message });

/** Vide, ou une adresse web : on refuse par exemple « javascript: ». */
function cleanUrl(value: unknown) {
  const url = clean(value, projectLimits.url, false);
  if (!url) return url;
  try {
    return ["http:", "https:"].includes(new URL(url).protocol) ? url : null;
  } catch {
    return null;
  }
}

// Le contenu reçu vient du navigateur : tout est vérifié ici.
export async function saveProjects(payload: ProjectsPayload): Promise<ProjectsResult> {
  await requireAdmin();

  const { headings, error } = cleanHeadings(payload?.headings);
  if (!headings) return fail(error);

  if (!Array.isArray(payload.projects) || payload.projects.length > projectLimits.count)
    return fail(`${projectLimits.count} projets maximum.`);

  const [existing, skills] = await Promise.all([getProjects(), getSkills()]);
  const known = new Set(existing.map((project) => project.slug));
  const knownSkills = new Set(skills.map((skill) => skill.slug));
  const kept = new Set<string>();
  const list: (Omit<Project, "slug"> & { slug: string | null })[] = [];

  for (const [index, item] of payload.projects.entries()) {
    const where = `Projet ${index + 1}`;

    const texts = {} as Record<(typeof projectTexts)[number]["name"], Localized>;
    for (const { name, label, max } of projectTexts) {
      texts[name] = { fr: "", en: "" };
      for (const locale of locales) {
        const value = clean(item?.[name]?.[locale], max);
        if (value === null)
          return fail(`${where} — ${label} (${locale.toUpperCase()}) : obligatoire, ${max} caractères maximum.`);
        texts[name][locale] = value;
      }
    }

    const period = clean(item.period, projectLimits.period);
    if (period === null) return fail(`${where} : la période est obligatoire.`);

    const links = { github: "", demo: "" };
    for (const { name, label } of projectLinks) {
      const url = cleanUrl(item[name]);
      if (url === null) return fail(`${where} — ${label} : l’adresse doit commencer par https:// ou http://.`);
      links[name] = url;
    }

    if (
      !Array.isArray(item.skills) ||
      new Set(item.skills).size !== item.skills.length ||
      !item.skills.every((slug) => knownSkills.has(slug))
    )
      return fail(`${where} : technologies périmées, rechargez la page.`);

    const image = item.image;
    if (image !== "" && !(typeof image === "string" && imageNamePattern.test(image) && (await readStoredFile(image))))
      return fail(`${where} : image introuvable, envoyez-la de nouveau.`);

    if (item.slug !== null) {
      if (!known.has(item.slug) || kept.has(item.slug))
        return fail(`${where} : liste périmée, rechargez la page.`);
      kept.add(item.slug);
    }

    list.push({ slug: item.slug, ...texts, ...links, period, skills: item.skills, image });
  }

  // Adresse des nouveaux projets : tirée du titre, unique, puis définitive.
  const taken = new Set(kept);
  const saved: Project[] = list.map((project) => {
    if (project.slug !== null) return { ...project, slug: project.slug };
    const base = slugify(project.title.fr, "projet");
    let slug = base;
    for (let n = 2; taken.has(slug) || known.has(slug); n++) slug = `${base}-${n}`;
    taken.add(slug);
    return { ...project, slug };
  });

  try {
    await saveProjectsSection(headings, saved);
  } catch (cause) {
    console.error("Enregistrement des projets impossible", cause);
    return fail("L’enregistrement a échoué. Réessayez.");
  }

  // Supprime les images qui ne servent plus à aucun projet.
  const used = new Set(saved.map((project) => project.image));
  await Promise.all(
    existing.filter(({ image }) => image && !used.has(image)).map(({ image }) => deleteFile(image)),
  );

  revalidatePath("/[lang]", "layout");
  revalidatePath("/sitemap.xml");

  return { ok: true, message: "Modifications enregistrées.", slugs: saved.map((p) => p.slug) };
}
