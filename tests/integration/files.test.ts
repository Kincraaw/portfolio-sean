// Envoi de fichiers, projets et CV.
import { existsSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { GET } from "@/app/api/files/[name]/route";
import { saveCv, uploadCv } from "@/app/admin/cv/actions";
import { saveProjects, uploadImage } from "@/app/admin/projets/actions";
import { getHeading, getProjects, getSettings } from "@/lib/content";
import { db } from "@/lib/db";
import { maxFileBytes } from "@/lib/files";
import type { ProjectsPayload } from "@/lib/project-fields";
import { createAdmin, signIn } from "../helpers/auth";
import { resetDatabase } from "../helpers/db";

beforeAll(async () => {
  await resetDatabase();
  await createAdmin();
  await signIn();
});

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const pdf = Buffer.from("%PDF-1.4\n%%EOF\n");

function form(field: string, data: Buffer, filename: string) {
  const body = new FormData();
  body.set(field, new File([new Uint8Array(data)], filename));
  return body;
}

// process.cwd() désigne un dossier temporaire pendant les tests.
const stored = (name: string) => existsSync(path.join(process.cwd(), "uploads", name));

const read = (name: string) =>
  GET(new Request("http://localhost/api/files/x"), { params: Promise.resolve({ name }) });

async function upload(result: ReturnType<typeof uploadImage>) {
  const value = await result;
  if (!value.ok) throw new Error(value.message);
  return value.name;
}

const headings = { fr: { title: "T", highlight: "" }, en: { title: "T", highlight: "" } };

describe("fichiers refusés", () => {
  it.each([
    ["un SVG renommé en PNG", Buffer.from("<svg onload=alert(1)>"), "Format refusé"],
    ["du HTML", Buffer.from("<html><script></script>"), "Format refusé"],
    ["un PDF à la place d’une image", pdf, "Format refusé"],
    ["une image trop lourde", Buffer.concat([png, Buffer.alloc(maxFileBytes)]), "trop lourde"],
  ])("image : %s", async (_label, data, message) => {
    const result = await uploadImage(form("image", data, "photo.png"));
    expect(result).toMatchObject({ ok: false });
    expect(!result.ok && result.message).toContain(message);
  });

  it("CV : image, HTML, fichier trop lourd ou absent", async () => {
    for (const data of [png, Buffer.from("<html>"), Buffer.concat([pdf, Buffer.alloc(maxFileBytes)])])
      expect((await uploadCv(form("cv", data, "cv.pdf"))).ok).toBe(false);
    expect((await uploadCv(new FormData())).ok).toBe(false);
    expect((await uploadImage(new FormData())).ok).toBe(false);
  });
});

describe("lecture des fichiers", () => {
  it("sert le fichier avec des en-têtes sûrs, sous un nom aléatoire", async () => {
    const name = await upload(uploadImage(form("image", png, "../../.env")));
    expect(name).toMatch(/^[0-9a-f-]{36}\.png$/);

    const response = await read(name);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(Buffer.from(await response.arrayBuffer())).toEqual(png);
  });

  it("empêche de lire d’autres fichiers du serveur", async () => {
    for (const name of ["../.env", "..%2F.env", ".env", "00000000-0000-0000-0000-000000000000.png"])
      expect((await read(name)).status, name).toBe(404);
  });
});

describe("projets", () => {
  const text = { fr: "texte", en: "text" };
  const project: ProjectsPayload["projects"][number] = {
    slug: null,
    title: { fr: "Nouveau projet", en: "New project" },
    context: text,
    period: "2026",
    summary: text,
    description: text,
    skills: ["react"],
    github: "",
    demo: "",
    image: "",
  };
  const save = async (change: Partial<typeof project>) =>
    saveProjects({ headings, projects: [...(await getProjects()), { ...project, ...change }] });

  it.each([
    ["lien javascript:", { demo: "javascript:alert(1)" }],
    ["lien data:", { github: "data:text/html,x" }],
    ["lien incomplet", { github: "github.com/x" }],
    ["technologie inconnue", { skills: ["inconnue"] }],
    ["technologie en double", { skills: ["react", "react"] }],
    ["chemin à la place d’une image", { image: "../../.env" }],
    ["image inexistante", { image: "00000000-0000-0000-0000-000000000000.png" }],
    ["période vide", { period: " " }],
    ["texte anglais vide", { summary: { fr: "a", en: "" } }],
    ["adresse inventée", { slug: "inventee" }],
  ])("refuse : %s", async (_label, change) => {
    expect((await save(change)).ok).toBe(false);
    expect(await db.project.count()).toBe(3);
  });

  it("ajoute un projet avec image, puis supprime l’image devenue inutile", async () => {
    const image = await upload(uploadImage(form("image", png, "a.png")));
    expect(await save({ image, demo: "https://example.com" })).toMatchObject({ ok: true });
    expect((await getProjects()).at(-1)).toMatchObject({ slug: "nouveau-projet", image });
    expect(await getHeading("projects", "fr")).toEqual(headings.fr);

    const without = (await getProjects()).slice(0, 3);
    expect((await saveProjects({ headings, projects: without })).ok).toBe(true);
    expect(stored(image)).toBe(false);
  });
});

describe("CV", () => {
  const data = { headings, intro: { fr: "intro", en: "intro" }, file: "" };

  it("refuse un fichier inconnu ou une image", async () => {
    const image = await upload(uploadImage(form("image", png, "a.png")));
    for (const file of [image, "../cv-sean.pdf", "00000000-0000-0000-0000-000000000000.pdf"])
      expect((await saveCv({ ...data, file })).ok).toBe(false);
  });

  it("remplace le PDF et supprime l’ancien", async () => {
    const first = await upload(uploadCv(form("cv", pdf, "cv.pdf")));
    expect((await saveCv({ ...data, file: first })).ok).toBe(true);
    expect((await getSettings()).cvFile).toBe(first);
    expect((await read(first)).headers.get("content-type")).toBe("application/pdf");

    const second = await upload(uploadCv(form("cv", pdf, "cv2.pdf")));
    expect((await saveCv({ ...data, file: second })).ok).toBe(true);
    expect([stored(first), stored(second)]).toEqual([false, true]);

    expect((await saveCv(data)).ok).toBe(true);
    expect(stored(second)).toBe(false);
  });
});
