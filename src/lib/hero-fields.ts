// Champs modifiables du haut de la page. Partagé entre le formulaire et le serveur.
export const heroFields = [
  { name: "availability", label: "Badge (laisser vide pour le masquer)", max: 80, required: false },
  { name: "hello", label: "Phrase d’accueil", max: 60, required: true },
  { name: "role", label: "Titre — première partie", max: 40, required: true },
  { name: "roleAccent", label: "Titre — partie en couleur", max: 40, required: true },
  { name: "roleEnd", label: "Titre — seconde ligne", max: 80, required: false },
  { name: "intro", label: "Présentation", max: 500, required: true, multiline: true },
] as const;

export type HeroFieldName = (typeof heroFields)[number]["name"];
export type HeroText = Record<HeroFieldName, string>;
