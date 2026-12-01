"use server";

import { revalidatePath } from "next/cache";
import type { Localized } from "@/i18n/config";
import { settingsWrite } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import { settingsLimits } from "@/lib/settings-fields";
import { cleanLocalized } from "@/lib/validation";
import type { SaveState } from "../actions";

export async function saveDescription(input: Localized): Promise<SaveState> {
  await requireAdmin();

  const description = cleanLocalized(input, settingsLimits.description);
  if (!description)
    return {
      ok: false,
      message: `Les deux descriptions sont obligatoires (${settingsLimits.description} caractères maximum).`,
    };

  try {
    await (await settingsWrite({ description })).query;
  } catch (cause) {
    console.error("Enregistrement de la description impossible", cause);
    return { ok: false, message: "L’enregistrement a échoué. Réessayez." };
  }

  revalidatePath("/[lang]", "layout");
  return { ok: true, message: "Modifications enregistrées." };
}
