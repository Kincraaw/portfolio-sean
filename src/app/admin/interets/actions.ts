"use server";

import { revalidatePath } from "next/cache";
import { saveInterests } from "@/lib/content";
import { interestLimits, isIcon, type Interest } from "@/lib/interest-fields";
import { requireAdmin } from "@/lib/session";
import { cleanLocalized } from "@/lib/validation";
import type { SaveState } from "../actions";

export async function updateInterests(input: Interest[]): Promise<SaveState> {
  await requireAdmin();
  const fail = (message: string): SaveState => ({ ok: false, message });

  if (!Array.isArray(input) || input.length < 1 || input.length > interestLimits.count)
    return fail(`Il faut entre 1 et ${interestLimits.count} centres d’intérêt.`);

  const list: Interest[] = [];
  for (const [index, item] of input.entries()) {
    const label = cleanLocalized(item?.label, interestLimits.label);
    if (!label)
      return fail(
        `Élément ${index + 1} : nom obligatoire en français et en anglais (${interestLimits.label} caractères maximum).`,
      );
    if (!isIcon(item.icon)) return fail(`Élément ${index + 1} : icône inconnue.`);
    list.push({ label, icon: item.icon });
  }

  try {
    await saveInterests(list);
  } catch (cause) {
    console.error("Enregistrement des centres d’intérêt impossible", cause);
    return fail("L’enregistrement a échoué. Réessayez.");
  }

  revalidatePath("/[lang]", "page");
  return { ok: true, message: "Modifications enregistrées." };
}
