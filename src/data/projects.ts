// Projets d'origine. Le site lit la base de données (gérée dans /admin) :
// cette liste ne sert que si aucune base n'est configurée.
import type { Project } from "@/lib/project-fields";

export const defaultProjects: Project[] = [
  {
    slug: "dashboard-alphalink",
    title: { fr: "Dashboard client", en: "Customer dashboard" },
    context: { fr: "Alternance — Alphalink", en: "Work-study — Alphalink" },
    period: "2023 — 2025",
    summary: {
      fr: "Le tableau de bord utilisé par les clients d’Alphalink, développé pendant mes deux ans d’alternance.",
      en: "The dashboard used by Alphalink’s customers, built during my two years of work-study.",
    },
    description: {
      fr: "J’ai participé à la création du dashboard client de l’entreprise en développant ses fonctionnalités en React, stylisées avec Tailwind CSS et pensées responsive pour un confort visuel sur tous les écrans.\n\nLe travail était versionné sur le GitHub de l’entreprise, chaque fonctionnalité avançant dans sa propre branche via GitKraken. J’ai aussi écrit des expressions régulières pour automatiser une fonction métier.",
      en: "I helped build the company’s customer dashboard by developing its features in React, styled with Tailwind CSS and designed to be responsive for a comfortable experience on every screen.\n\nWork was versioned on the company’s GitHub, with each feature developed in its own branch using GitKraken. I also wrote regular expressions to automate a business process.",
    },
    skills: ["react", "javascript", "tailwind", "git"],
    github: "",
    demo: "",
    image: "",
  },
  {
    slug: "boutique-ecommerce",
    title: { fr: "Boutique e-commerce", en: "E-commerce store" },
    context: { fr: "Projet d’école — Ingetis", en: "School project — Ingetis" },
    period: "2024 — 2025",
    summary: {
      fr: "Un site e-commerce inspiré de celui de Nike, de la base de données à l’interface.",
      en: "An e-commerce website inspired by Nike’s, from the database to the interface.",
    },
    description: {
      fr: "Projet d’école réalisé de bout en bout : catalogue de produits, pages produit et logique côté serveur.\n\nLe site est développé en PHP avec une base de données SQL, et une interface en HTML, CSS et JavaScript.",
      en: "A school project built end to end: product catalogue, product pages and server-side logic.\n\nThe site is built in PHP with a SQL database, and an interface in HTML, CSS and JavaScript.",
    },
    skills: ["php", "sql", "html-css", "javascript"],
    github: "",
    demo: "",
    image: "",
  },
  {
    slug: "portfolio",
    title: { fr: "Mon portfolio", en: "My portfolio" },
    context: { fr: "Projet personnel", en: "Personal project" },
    period: "2026",
    summary: {
      fr: "Le site sur lequel vous vous trouvez : un portfolio moderne, animé et responsive.",
      en: "The site you’re on right now: a modern, animated and responsive portfolio.",
    },
    description: {
      fr: "Conçu et développé de zéro avec Next.js, React et TypeScript, ce portfolio présente mon parcours, mes compétences et mes projets.\n\nIl propose un thème clair et sombre avec transition animée, un atome animé pour mes centres d’intérêt, une version anglaise, et une page dédiée à chaque compétence et à chaque projet.",
      en: "Designed and built from scratch with Next.js, React and TypeScript, this portfolio presents my background, skills and projects.\n\nIt features light and dark themes with an animated transition, an animated atom for my interests, a French and English version, and a dedicated page for every skill and project.",
    },
    skills: ["react", "nextjs", "typescript", "tailwind", "html-css", "git"],
    github: "https://github.com/Kincraaw/portfolio-sean",
    demo: "",
    image: "",
  },
];
