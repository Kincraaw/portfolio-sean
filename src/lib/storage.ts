// Stockage des images, sur le disque pour le développement.
// Pour la mise en ligne sur Vercel, seul ce fichier devra passer à Vercel Blob :
// le disque d'un serveur Vercel ne conserve pas les fichiers envoyés.
import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { imageNamePattern } from "./project-fields";

const folder = path.join(process.cwd(), "uploads");

const types = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

/** Reconnaît le format d'après le contenu : le nom du fichier peut mentir. */
export function detectImage(data: Buffer): keyof typeof types | null {
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return "png";
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpg";
  if (data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP")
    return "webp";
  return null;
}

export async function saveImage(data: Buffer, extension: keyof typeof types) {
  // Nom aléatoire : le nom d'origine n'est jamais utilisé.
  const name = `${randomUUID()}.${extension}`;
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, name), data);
  return name;
}

export async function readImage(name: string) {
  // Le format strict du nom empêche de lire un autre fichier du serveur.
  if (!imageNamePattern.test(name)) return null;
  try {
    const data = await readFile(path.join(folder, name));
    return { data, type: types[name.split(".")[1] as keyof typeof types] };
  } catch {
    return null;
  }
}

export async function deleteImage(name: string) {
  if (imageNamePattern.test(name)) await unlink(path.join(folder, name)).catch(() => {});
}
