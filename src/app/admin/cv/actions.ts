"use server";

import { revalidatePath } from "next/cache";
import { getSettings, headingWrites, settingsWrite } from "@/lib/content";
import { db } from "@/lib/db";
import { maxFileBytes, pdfNamePattern } from "@/lib/files";
import { requireAdmin } from "@/lib/session";
import { settingsLimits, type CvPayload } from "@/lib/settings-fields";
import { deleteFile, detectType, readStoredFile, saveFile } from "@/lib/storage";
import { cleanHeadings, cleanLocalized } from "@/lib/validation";
import type { SaveState } from "../actions";

export type UploadResult = { ok: true; name: string } | { ok: false; message: string };

export async function uploadCv(formData: FormData): Promise<UploadResult> {
  await requireAdmin();

  const file = formData.get("cv");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Aucun fichier reçu." };
  if (file.size > maxFileBytes) return { ok: false, message: "Fichier trop lourd : 4 Mo maximum." };

  const data = Buffer.from(await file.arrayBuffer());
  if (detectType(data) !== "pdf") return { ok: false, message: "Format refusé : PDF uniquement." };

  try {
    return { ok: true, name: await saveFile(data, "pdf") };
  } catch (cause) {
    console.error("Envoi du CV impossible", cause);
    return { ok: false, message: "L’envoi a échoué. Réessayez." };
  }
}

export async function saveCv(payload: CvPayload): Promise<SaveState> {
  await requireAdmin();
  const fail = (message: string): SaveState => ({ ok: false, message });

  const { headings, error } = cleanHeadings(payload?.headings);
  if (!headings) return fail(error);

  const intro = cleanLocalized(payload.intro, settingsLimits.cvIntro, false);
  if (!intro) return fail(`Introduction : ${settingsLimits.cvIntro} caractères maximum.`);

  const file = payload.file;
  if (file !== "" && !(typeof file === "string" && pdfNamePattern.test(file) && (await readStoredFile(file))))
    return fail("CV introuvable, envoyez-le de nouveau.");

  const previous = (await getSettings()).cvFile;

  try {
    const settings = await settingsWrite({ cvIntro: intro, cvFile: file });
    await db.$transaction([settings.query, ...headingWrites("cv", headings)]);
  } catch (cause) {
    console.error("Enregistrement du CV impossible", cause);
    return fail("L’enregistrement a échoué. Réessayez.");
  }

  if (previous && previous !== file) await deleteFile(previous);

  revalidatePath("/[lang]", "page");
  return { ok: true, message: "Modifications enregistrées." };
}
