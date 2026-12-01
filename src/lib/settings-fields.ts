// Parcours, CV, contact et référencement : types et limites.
import type { Localized } from "@/i18n/config";
import type { Heading } from "./skill-fields";

// ---- Parcours ----
export type TimelineEntry = {
  title: Localized;
  place: Localized;
  period: Localized;
  /** Une mission par ligne (facultatif) */
  details: Localized;
};

export const timelineTexts = [
  { name: "title", label: "Intitulé", max: 100, required: true },
  { name: "place", label: "Entreprise ou école", max: 100, required: true },
  { name: "period", label: "Période", max: 60, required: true },
  { name: "details", label: "Missions — une par ligne (facultatif)", max: 1500, required: false, rows: 5 },
] as const;

export const timelineKinds = [
  { kind: "job", list: "jobs", label: "Expériences", add: "+ Ajouter une expérience" },
  { kind: "education", list: "education", label: "Formations", add: "+ Ajouter une formation" },
] as const;

export const maxEntries = 20;

export type ExperiencePayload = {
  headings: Localized<Heading>;
  jobs: TimelineEntry[];
  education: TimelineEntry[];
};

export const lines = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);

// ---- Réglages ----
export type SiteSettings = {
  email: string;
  githubUsername: string;
  /** Nom du PDF envoyé depuis l'admin (vide = CV d'origine) */
  cvFile: string;
  cvIntro: Localized;
  contactIntro: Localized;
  subjects: Localized<string[]>;
  /** Texte affiché par les moteurs de recherche et les aperçus de partage */
  description: Localized;
};

export const settingsLimits = {
  email: 100,
  cvIntro: 200,
  contactIntro: 400,
  subject: 60,
  subjects: 8,
  description: 300,
};

export type CvPayload = { headings: Localized<Heading>; intro: Localized; file: string };

export type ContactPayload = {
  headings: Localized<Heading>;
  intro: Localized;
  subjects: Localized<string[]>;
  email: string;
  githubUsername: string;
};

export const emailPattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
export const githubPattern = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
export const githubUrl = (username: string) => `https://github.com/${username}`;
