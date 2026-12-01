// Types et limites des projets. Partagé entre le site, le formulaire et le serveur.
import type { Localized } from "@/i18n/config";
import type { Heading } from "./skill-fields";

export type Project = {
  /** Utilisé dans l'URL : /<langue>/projets/<slug> */
  slug: string;
  title: Localized;
  /** Cadre du projet : entreprise, école, perso… */
  context: Localized;
  period: string;
  /** Une phrase, affichée en accroche */
  summary: Localized;
  /** Texte libre ; une ligne vide sépare deux paragraphes */
  description: Localized;
  /** Slugs des compétences utilisées */
  skills: string[];
  /** Adresses facultatives (vide = pas de bouton) */
  github: string;
  demo: string;
  /** Nom du fichier image envoyé depuis l'admin (vide = pas d'image) */
  image: string;
};

/** Champs en deux langues, avec leur libellé dans l'admin. */
export const projectTexts = [
  { name: "title", label: "Titre", max: 60 },
  { name: "context", label: "Cadre", max: 60 },
  { name: "summary", label: "Accroche", max: 200, rows: 3 },
  { name: "description", label: "Description (ligne vide = nouveau paragraphe)", max: 3000, rows: 10 },
] as const;

export const projectLinks = [
  { name: "github", label: "Lien vers le code (facultatif)" },
  { name: "demo", label: "Lien vers le site en ligne (facultatif)" },
] as const;

export const projectLimits = { period: 30, url: 200, title: 60, count: 30 };

export type ProjectsPayload = {
  headings: Localized<Heading>;
  projects: (Omit<Project, "slug"> & { slug: string | null })[];
};

// Images : 4 Mo au maximum (la limite d'envoi de Vercel est de 4,5 Mo).
export const maxImageBytes = 4 * 1024 * 1024;
export const imageNamePattern = /^[0-9a-f-]{36}\.(png|jpg|webp)$/;
export const imageUrl = (name: string) => `/api/images/${name}`;

export const paragraphs = (text: string) =>
  text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);

export const projectsBySkill = (projects: Project[], slug: string) =>
  projects.filter((project) => project.skills.includes(slug));
