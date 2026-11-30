"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import { auth } from "@/lib/auth";
import { saveHeroTexts } from "@/lib/content";
import { heroFields, type HeroText } from "@/lib/hero-fields";
import { requireAdmin } from "@/lib/session";
import { MissingTranslationKey, translateFrenchToEnglish } from "@/lib/translate";

export async function logout() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/admin/login");
}

export type SaveState = { ok: boolean; message: string };

export async function updateHero(
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  // Une action est appelable directement : on revérifie la session ici.
  await requireAdmin();

  const texts = {} as Record<Locale, HeroText>;

  // On ne lit que les champs attendus, et on les vérifie un par un.
  for (const locale of locales) {
    const text = {} as HeroText;

    for (const { name, label, max, required } of heroFields) {
      const raw = formData.get(`${locale}.${name}`);
      const value = typeof raw === "string" ? raw.trim() : null;
      const where = `${locale.toUpperCase()} — ${label}`;

      if (value === null) return { ok: false, message: `${where} : champ manquant.` };
      if (required && !value) return { ok: false, message: `${where} : ce champ est obligatoire.` };
      if (value.length > max)
        return { ok: false, message: `${where} : ${max} caractères maximum.` };

      text[name] = value;
    }

    texts[locale] = text;
  }

  try {
    await saveHeroTexts(texts);
  } catch (error) {
    console.error("Enregistrement du haut de page impossible", error);
    return { ok: false, message: "L’enregistrement a échoué. Réessayez." };
  }

  // Régénère la page d'accueil dans les deux langues.
  revalidatePath("/[lang]", "page");

  return { ok: true, message: "Modifications enregistrées." };
}

export type TranslationResult =
  | { ok: true; texts: Partial<HeroText> }
  | { ok: false; message: string };

export async function translateHero(french: Partial<HeroText>): Promise<TranslationResult> {
  // Chaque traduction consomme le quota : réservé à l'admin.
  await requireAdmin();

  const texts: Partial<HeroText> = {};
  const toTranslate: { name: keyof HeroText; value: string }[] = [];

  // On n'accepte que les champs traduisibles, dans la limite de leur longueur.
  for (const { name, max, translate } of heroFields) {
    const raw: unknown = french?.[name];
    if (!translate || typeof raw !== "string") continue;

    const value = raw.trim();
    if (value.length > max) return { ok: false, message: "Texte trop long pour être traduit." };

    if (value) toTranslate.push({ name, value });
    else texts[name] = ""; // Champ vidé en français : vidé en anglais.
  }

  if (toTranslate.length === 0) return { ok: true, texts };

  try {
    const translations = await translateFrenchToEnglish(toTranslate.map((item) => item.value));
    toTranslate.forEach(({ name }, index) => (texts[name] = translations[index]));
    return { ok: true, texts };
  } catch (error) {
    if (error instanceof MissingTranslationKey)
      return { ok: false, message: "Traduction non configurée : ajoutez DEEPL_API_KEY dans .env." };

    console.error("Traduction impossible", error);
    return { ok: false, message: "La traduction a échoué. Vos textes n’ont pas été modifiés." };
  }
}
