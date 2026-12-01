import { describe, expect, it } from "vitest";
import { alternatesFor, isLocale, localePath, switchLocalePath } from "@/i18n/config";
import { fileNamePattern, imageNamePattern, pdfNamePattern } from "@/lib/files";
import { paragraphs, projectsBySkill, type Project } from "@/lib/project-fields";
import { emailPattern, githubPattern, lines } from "@/lib/settings-fields";
import { isCategory, slugify } from "@/lib/skill-fields";
import { detectType } from "@/lib/storage";
import { clean, cleanHeadings, cleanLocalized } from "@/lib/validation";

describe("vérification des textes", () => {
  it("retire les espaces et applique la longueur maximale", () => {
    expect(clean("  abc  ", 3)).toBe("abc");
    expect(clean("abcd", 3)).toBeNull();
  });

  it("refuse un champ obligatoire vide et ce qui n’est pas un texte", () => {
    expect(clean("   ", 10)).toBeNull();
    expect(clean("", 10, false)).toBe("");
    for (const value of [undefined, null, 42, ["a"], { toString: () => "a" }])
      expect(clean(value, 10)).toBeNull();
  });

  it("exige les deux langues", () => {
    expect(cleanLocalized({ fr: "a", en: "b" }, 5)).toEqual({ fr: "a", en: "b" });
    expect(cleanLocalized({ fr: "a" }, 5)).toBeNull();
    expect(cleanLocalized(undefined, 5)).toBeNull();
  });

  it("vérifie les titres de section", () => {
    const ok = { fr: { title: "T", highlight: "" }, en: { title: "T", highlight: "H" } };
    expect(cleanHeadings(ok).headings).toEqual(ok);
    expect(cleanHeadings({ ...ok, en: { title: "", highlight: "" } }).error).toContain("EN");
    expect(cleanHeadings(undefined).error).toBeDefined();
  });
});

describe("adresses des pages", () => {
  it.each([
    ["Vue.js", "vue-js"],
    ["C#", "c-sharp"],
    ["C++", "c-plus-plus"],
    ["Météo & Été", "meteo-ete"],
    ["../../etc", "etc"],
    ["???", "competence"],
  ])("transforme %s en %s", (name, slug) => expect(slugify(name)).toBe(slug));

  it("gère les langues", () => {
    expect(localePath("en")).toBe("/en");
    expect(localePath("fr", "/#about")).toBe("/fr#about");
    expect(localePath("en", "/projets/x")).toBe("/en/projets/x");
    expect(switchLocalePath("/fr/projets/x", "en")).toBe("/en/projets/x");
    expect(isLocale("de")).toBe(false);
    expect(alternatesFor("en", "/x").languages["x-default"]).toBe("/fr/x");
  });
});

describe("contrôle des données saisies", () => {
  it("découpe les paragraphes et les lignes", () => {
    expect(paragraphs("a\n\n  \n\nb\nc")).toEqual(["a", "b\nc"]);
    expect(lines(" a \n\n b ")).toEqual(["a", "b"]);
  });

  it("refuse les catégories héritées d’un objet", () => {
    expect(isCategory("frontend")).toBe(true);
    expect(isCategory("__proto__")).toBe(false);
    expect(isCategory("constructor")).toBe(false);
  });

  it("filtre les projets par compétence", () => {
    const list = [{ skills: ["a"] }, { skills: ["b"] }] as Project[];
    expect(projectsBySkill(list, "b")).toEqual([list[1]]);
  });

  it("refuse les emails et noms GitHub piégés", () => {
    expect(emailPattern.test("sean@example.com")).toBe(true);
    expect(emailPattern.test("a@b.com?cc=c@d.com")).toBe(false);
    expect(githubPattern.test("Kincraaw")).toBe(true);
    expect(githubPattern.test("evil.com/x")).toBe(false);
  });

  it("n’accepte que des noms de fichiers générés par le site", () => {
    const id = "0e00ceca-bf66-40f9-b2cf-ce9b5f6822b6";
    expect(fileNamePattern.test(`${id}.pdf`)).toBe(true);
    expect(imageNamePattern.test(`${id}.pdf`)).toBe(false);
    expect(pdfNamePattern.test(`${id}.png`)).toBe(false);
    for (const name of ["../.env", `../${id}.png`, `${id}.svg`, `${id}.png.exe`])
      expect(fileNamePattern.test(name)).toBe(false);
  });

  it("reconnaît un fichier à son contenu, pas à son nom", () => {
    expect(detectType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("png");
    expect(detectType(Buffer.from([0xff, 0xd8, 0xff, 0x00]))).toBe("jpg");
    expect(detectType(Buffer.from("RIFF0000WEBP"))).toBe("webp");
    expect(detectType(Buffer.from("%PDF-1.7"))).toBe("pdf");
    expect(detectType(Buffer.from("<svg onload=alert(1)>"))).toBeNull();
    expect(detectType(Buffer.alloc(0))).toBeNull();
  });
});
