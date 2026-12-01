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
