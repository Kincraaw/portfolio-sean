"use server";

import { revalidatePath } from "next/cache";
import type { Localized } from "@/i18n/config";
import { saveExperienceSection } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import {
  maxEntries,
  timelineKinds,
  timelineTexts,
  type ExperiencePayload,
  type TimelineEntry,
} from "@/lib/settings-fields";
import { cleanHeadings, cleanLocalized } from "@/lib/validation";
import type { SaveState } from "../actions";

export async function saveExperience(payload: ExperiencePayload): Promise<SaveState> {
  await requireAdmin();
  const fail = (message: string): SaveState => ({ ok: false, message });

  const { headings, error } = cleanHeadings(payload?.headings);
  if (!headings) return fail(error);

  const result: ExperiencePayload = { headings, jobs: [], education: [] };

  for (const { list, label } of timelineKinds) {
    const entries = payload[list];
    if (!Array.isArray(entries) || entries.length > maxEntries)
      return fail(`${label} : ${maxEntries} éléments maximum.`);

    for (const [index, item] of entries.entries()) {
      const entry = {} as Record<(typeof timelineTexts)[number]["name"], Localized>;
      for (const field of timelineTexts) {
        const value = cleanLocalized(item?.[field.name], field.max, field.required);
        if (!value)
          return fail(
            `${label} ${index + 1} — ${field.label} : ${field.required ? "obligatoire en français et en anglais, " : ""}${field.max} caractères maximum.`,
          );
        entry[field.name] = value;
      }
      result[list].push(entry satisfies TimelineEntry);
    }
  }

  try {
    await saveExperienceSection(result);
  } catch (cause) {
    console.error("Enregistrement du parcours impossible", cause);
    return fail("L’enregistrement a échoué. Réessayez.");
  }

  revalidatePath("/[lang]", "page");
  return { ok: true, message: "Modifications enregistrées." };
}
