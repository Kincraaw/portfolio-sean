"use server";

import { revalidatePath } from "next/cache";
import { locales, type Locale } from "@/i18n/config";
import {
  aboutFields,
  aboutLists,
  maxItemLength,
  maxListItems,
  type AboutText,
} from "@/lib/about-fields";
import { saveAboutTexts } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import { MissingTranslationKey, translateFrenchToEnglish } from "@/lib/translate";
import type { SaveState } from "../actions";

export async function updateAbout(_previous: SaveState, formData: FormData): Promise<SaveState> {
  await requireAdmin();

  const texts = {} as Record<Locale, AboutText>;
  const error = (message: string): SaveState => ({ ok: false, message });

  for (const locale of locales) {
    const text = {} as AboutText;

    for (const { name, label, max, required } of aboutFields) {
      const raw = formData.get(`${locale}.${name}`);
      const where = `${locale.toUpperCase()} — ${label}`;
      if (typeof raw !== "string") return error(`${where} : champ manquant.`);
      const value = raw.trim();
      if (required && !value) return error(`${where} : ce champ est obligatoire.`);
      if (value.length > max) return error(`${where} : ${max} caractères maximum.`);
      text[name] = value;
    }

    for (const { name, label } of aboutLists) {
      const items = formData.getAll(`${locale}.${name}`);
      const where = `${locale.toUpperCase()} — ${label}`;
      if (items.length > maxListItems) return error(`${where} : ${maxListItems} éléments maximum.`);

      text[name] = [];
      for (const item of items) {
        const value = typeof item === "string" ? item.trim() : "";
        if (!value) return error(`${where} : un élément est vide.`);
        if (value.length > maxItemLength)
          return error(`${where} : ${maxItemLength} caractères maximum par élément.`);
        text[name].push(value);
      }
    }

    texts[locale] = text;
  }

  // Chaque élément doit exister dans les deux langues.
  if (aboutLists.some(({ name }) => texts.fr[name].length !== texts.en[name].length))
    return error("Les listes française et anglaise doivent avoir la même longueur.");

  try {
    await saveAboutTexts(texts);
  } catch (cause) {
    console.error("Enregistrement de « À propos » impossible", cause);
    return error("L’enregistrement a échoué. Réessayez.");
  }

  revalidatePath("/[lang]", "page");
  return { ok: true, message: "Modifications enregistrées." };
}

export type TextsTranslation = { ok: true; texts: string[] } | { ok: false; message: string };

/** Traduit une liste de textes ; les textes vides restent vides. */
export async function translateAboutTexts(french: string[]): Promise<TextsTranslation> {
  await requireAdmin();

  const valid =
    Array.isArray(french) &&
    french.length <= aboutFields.length + aboutLists.length * maxListItems &&
    french.every((text) => typeof text === "string" && text.length <= 700);
  if (!valid) return { ok: false, message: "Texte trop long pour être traduit." };

  const filled = french.map((text) => text.trim()).filter(Boolean);

  try {
    const translations = filled.length ? await translateFrenchToEnglish(filled) : [];
    let next = 0;
    return { ok: true, texts: french.map((text) => (text.trim() ? translations[next++] : "")) };
  } catch (cause) {
    if (cause instanceof MissingTranslationKey)
      return { ok: false, message: "Traduction non configurée : ajoutez DEEPL_API_KEY dans .env." };

    console.error("Traduction impossible", cause);
    return { ok: false, message: "La traduction a échoué. Vos textes n’ont pas été modifiés." };
  }
}
