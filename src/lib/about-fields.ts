// Champs de la section « À propos ». Partagé entre le formulaire et le serveur.
export const aboutFields = [
  { name: "title", label: "Titre — première partie", max: 60, required: true },
  { name: "highlight", label: "Titre — partie en couleur", max: 60, required: false },
  { name: "p1", label: "Paragraphe 1", max: 700, required: true, rows: 8 },
  { name: "p2", label: "Paragraphe 2", max: 700, required: false, rows: 6 },
  { name: "p3", label: "Paragraphe 3 — **gras** (vide = masqué)", max: 500, required: false, rows: 4 },
  { name: "region", label: "Localisation (vide = masquée)", max: 80, required: false },
] as const;

export const aboutLists = [
  { name: "qualities", label: "Qualités", itemLabel: "Qualité" },
  { name: "languages", label: "Langues", itemLabel: "Langue" },
] as const;

export const maxListItems = 10;
export const maxItemLength = 40;

export type AboutFieldName = (typeof aboutFields)[number]["name"];
export type AboutListName = (typeof aboutLists)[number]["name"];
export type AboutText = Record<AboutFieldName, string> & Record<AboutListName, string[]>;
