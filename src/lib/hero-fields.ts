// Champs modifiables du haut de la page. Partagé entre le formulaire et le serveur.
// translate: false pour le titre : l'ordre des mots s'inverse en anglais
// (« Développeur Fullstack » → « Fullstack Developer »).
export const heroFields = [
  { name: "availability", translate: true, label: "Badge (laisser vide pour le masquer)", max: 80, required: false },
  { name: "hello", translate: true, label: "Phrase d’accueil", max: 60, required: true },
  { name: "role", translate: false, label: "Titre — première partie", max: 40, required: true },
  { name: "roleAccent", translate: false, label: "Titre — partie en couleur", max: 40, required: true },
  { name: "roleEnd", translate: true, label: "Titre — seconde ligne", max: 80, required: false },
  { name: "intro", translate: true, label: "Présentation", max: 500, required: true, multiline: true },
] as const;

export type HeroFieldName = (typeof heroFields)[number]["name"];
export type HeroText = Record<HeroFieldName, string>;
