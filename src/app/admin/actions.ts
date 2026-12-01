"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import { auth } from "@/lib/auth";
import { saveHeroTexts } from "@/lib/content";
import { heroFields, type HeroText } from "@/lib/hero-fields";
import { requireAdmin } from "@/lib/session";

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
  revalidatePath("/opengraph-image");

  return { ok: true, message: "Modifications enregistrées." };
}
