import { locales } from "@/i18n/config";
import { skillLimits, type SkillsPayload } from "./skill-fields";

/** Texte nettoyé, ou null si la valeur n'est pas un texte acceptable. */
export function clean(value: unknown, max: number, required = true) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return (required && !text) || text.length > max ? null : text;
}

/** Titres de section vérifiés, ou un message d'erreur. */
export function cleanHeadings(input: SkillsPayload["headings"] | undefined) {
  const headings = {} as SkillsPayload["headings"];
  for (const locale of locales) {
    const title = clean(input?.[locale]?.title, skillLimits.title);
    const highlight = clean(input?.[locale]?.highlight, skillLimits.title, false);
    if (title === null || highlight === null)
      return {
        error: `Titre ${locale.toUpperCase()} : obligatoire, ${skillLimits.title} caractères maximum.`,
      };
    headings[locale] = { title, highlight };
  }
  return { headings };
}

/** Texte français et anglais vérifié, ou null. */
export function cleanLocalized(
  value: Partial<Record<string, unknown>> | undefined,
  max: number,
  required = true,
) {
  const fr = clean(value?.fr, max, required);
  const en = clean(value?.en, max, required);
  return fr === null || en === null ? null : { fr, en };
}
