// Stockage des fichiers envoyés depuis l'admin.
// - Sur ton ordinateur : le dossier `uploads/`.
// - Sur Vercel : Vercel Blob (le disque du serveur ne conserve rien).
import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";
import { fileNamePattern } from "./files";

const folder = path.join(process.cwd(), "uploads");

const types = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  pdf: "application/pdf",
};
export type FileExtension = keyof typeof types;

function blobEnabled() {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return true;
  // Mieux vaut une erreur claire qu'un fichier perdu sans le dire.
  if (process.env.VERCEL) throw new Error("Stockage Vercel Blob non configuré.");
  return false;
}

const blobPath = (name: string) => `uploads/${name}`;

/** Reconnaît le format d'après le contenu : le nom du fichier peut mentir. */
export function detectType(data: Buffer): FileExtension | null {
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return "png";
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpg";
  if (data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP")
    return "webp";
  if (data.toString("ascii", 0, 5) === "%PDF-") return "pdf";
  return null;
}

export async function saveFile(data: Buffer, extension: FileExtension) {
  // Nom aléatoire : le nom d'origine n'est jamais utilisé.
  const name = `${randomUUID()}.${extension}`;

  if (blobEnabled()) {
    await put(blobPath(name), data, {
      access: "public",
      addRandomSuffix: false,
      contentType: types[extension],
    });
  } else {
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), data);
  }

  return name;
}

export async function readStoredFile(name: string) {
  // Le format strict du nom empêche de lire un autre fichier du serveur.
  if (!fileNamePattern.test(name)) return null;
  const type = types[name.split(".")[1] as FileExtension];

  try {
    if (blobEnabled()) {
      const result = await get(blobPath(name), { access: "public" });
      if (result?.statusCode !== 200) return null;
      return { data: await new Response(result.stream).arrayBuffer(), type };
    }
    return { data: new Uint8Array(await readFile(path.join(folder, name))).buffer, type };
  } catch {
    return null;
  }
}

export async function deleteFile(name: string) {
  if (!fileNamePattern.test(name)) return;
  try {
    if (blobEnabled()) await del(blobPath(name));
    else await unlink(path.join(folder, name));
  } catch (cause) {
    console.error(`Fichier non supprimé : ${name}`, cause);
  }
}
