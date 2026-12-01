// Centres d'intérêt : types et limites.
import type { Localized } from "@/i18n/config";

export const iconNames = {
  plane: "Avion",
  gamepad: "Manette",
  laptop: "Ordinateur",
  music: "Musique",
  headphones: "Casque audio",
  camera: "Appareil photo",
  film: "Cinéma",
  book: "Livre",
  palette: "Dessin",
  dumbbell: "Musculation",
  bike: "Vélo",
  trophy: "Trophée",
  mountain: "Montagne",
  car: "Voiture",
  cooking: "Cuisine",
  globe: "Globe",
};

export type IconKey = keyof typeof iconNames;

export const isIcon = (value: unknown): value is IconKey =>
  typeof value === "string" && Object.hasOwn(iconNames, value);

export type Interest = { label: Localized; icon: IconKey };

// L'atome a trois orbites, avec au plus deux électrons chacune.
export const interestLimits = { count: 6, label: 24 };
