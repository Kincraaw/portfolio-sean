"use server";

import { revalidatePath } from "next/cache";
import { locales, type Localized } from "@/i18n/config";
import { headingWrites, settingsWrite } from "@/lib/content";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import {
  emailPattern,
  githubPattern,
  settingsLimits,
  type ContactPayload,
} from "@/lib/settings-fields";
import { clean, cleanHeadings, cleanLocalized } from "@/lib/validation";
import type { SaveState } from "../actions";

export async function saveContact(payload: ContactPayload): Promise<SaveState> {
  await requireAdmin();
  const fail = (message: string): SaveState => ({ ok: false, message });

  const { headings, error } = cleanHeadings(payload?.headings);
  if (!headings) return fail(error);

  const intro = cleanLocalized(payload.intro, settingsLimits.contactIntro, false);
  if (!intro) return fail(`Introduction : ${settingsLimits.contactIntro} caractères maximum.`);

  const subjects: Localized<string[]> = { fr: [], en: [] };
  for (const locale of locales) {
    const list = payload.subjects?.[locale];
    if (!Array.isArray(list) || list.length < 1 || list.length > settingsLimits.subjects)
      return fail(`Sujets ${locale.toUpperCase()} : entre 1 et ${settingsLimits.subjects}.`);
    for (const item of list) {
      const value = clean(item, settingsLimits.subject);
      if (value === null) return fail(`Sujets : ${settingsLimits.subject} caractères maximum chacun.`);
      subjects[locale].push(value);
    }
    if (new Set(subjects[locale]).size !== subjects[locale].length)
      return fail(`Sujets ${locale.toUpperCase()} : un sujet est en double.`);
  }
  if (subjects.fr.length !== subjects.en.length)
    return fail("Il faut le même nombre de sujets en français et en anglais.");

  const email = clean(payload.email, settingsLimits.email);
  if (!email || !emailPattern.test(email)) return fail("Adresse email invalide.");

  const githubUsername = clean(payload.githubUsername, 39);
  if (!githubUsername || !githubPattern.test(githubUsername))
    return fail("Nom d’utilisateur GitHub invalide (sans « @ » ni adresse complète).");

  try {
    const settings = await settingsWrite({ contactIntro: intro, subjects, email, githubUsername });
    await db.$transaction([settings.query, ...headingWrites("contact", headings)]);
  } catch (cause) {
    console.error("Enregistrement du contact impossible", cause);
    return fail("L’enregistrement a échoué. Réessayez.");
  }

  // Le lien GitHub apparaît aussi en haut de page et dans les métadonnées.
  revalidatePath("/[lang]", "layout");
  return { ok: true, message: "Modifications enregistrées." };
}
