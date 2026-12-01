-- CreateTable
CREATE TABLE "project" (
    "slug" TEXT NOT NULL,
    "titleFr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "contextFr" TEXT NOT NULL,
    "contextEn" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "summaryFr" TEXT NOT NULL,
    "summaryEn" TEXT NOT NULL,
    "descriptionFr" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "skills" TEXT[],
    "github" TEXT NOT NULL,
    "demo" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_pkey" PRIMARY KEY ("slug")
);

-- Reprend les projets qui étaient écrits dans le code.
INSERT INTO "project" ("slug", "titleFr", "titleEn", "contextFr", "contextEn", "period", "summaryFr", "summaryEn", "descriptionFr", "descriptionEn", "skills", "github", "demo", "image", "position", "updatedAt") VALUES
('dashboard-alphalink', 'Dashboard client', 'Customer dashboard', 'Alternance — Alphalink', 'Work-study — Alphalink', '2023 — 2025', 'Le tableau de bord utilisé par les clients d’Alphalink, développé pendant mes deux ans d’alternance.', 'The dashboard used by Alphalink’s customers, built during my two years of work-study.', 'J’ai participé à la création du dashboard client de l’entreprise en développant ses fonctionnalités en React, stylisées avec Tailwind CSS et pensées responsive pour un confort visuel sur tous les écrans.

Le travail était versionné sur le GitHub de l’entreprise, chaque fonctionnalité avançant dans sa propre branche via GitKraken. J’ai aussi écrit des expressions régulières pour automatiser une fonction métier.', 'I helped build the company’s customer dashboard by developing its features in React, styled with Tailwind CSS and designed to be responsive for a comfortable experience on every screen.

Work was versioned on the company’s GitHub, with each feature developed in its own branch using GitKraken. I also wrote regular expressions to automate a business process.', ARRAY['react', 'javascript', 'tailwind', 'git'], '', '', '', 0, CURRENT_TIMESTAMP),
('boutique-ecommerce', 'Boutique e-commerce', 'E-commerce store', 'Projet d’école — Ingetis', 'School project — Ingetis', '2024 — 2025', 'Un site e-commerce inspiré de celui de Nike, de la base de données à l’interface.', 'An e-commerce website inspired by Nike’s, from the database to the interface.', 'Projet d’école réalisé de bout en bout : catalogue de produits, pages produit et logique côté serveur.

Le site est développé en PHP avec une base de données SQL, et une interface en HTML, CSS et JavaScript.', 'A school project built end to end: product catalogue, product pages and server-side logic.

The site is built in PHP with a SQL database, and an interface in HTML, CSS and JavaScript.', ARRAY['php', 'sql', 'html-css', 'javascript'], '', '', '', 1, CURRENT_TIMESTAMP),
('portfolio', 'Mon portfolio', 'My portfolio', 'Projet personnel', 'Personal project', '2026', 'Le site sur lequel vous vous trouvez : un portfolio moderne, animé et responsive.', 'The site you’re on right now: a modern, animated and responsive portfolio.', 'Conçu et développé de zéro avec Next.js, React et TypeScript, ce portfolio présente mon parcours, mes compétences et mes projets.

Il propose un thème clair et sombre avec transition animée, un atome animé pour mes centres d’intérêt, une version anglaise, et une page dédiée à chaque compétence et à chaque projet.', 'Designed and built from scratch with Next.js, React and TypeScript, this portfolio presents my background, skills and projects.

It features light and dark themes with an animated transition, an animated atom for my interests, a French and English version, and a dedicated page for every skill and project.', ARRAY['react', 'nextjs', 'typescript', 'tailwind', 'html-css', 'git'], 'https://github.com/Kincraaw/portfolio-sean', '', '', 2, CURRENT_TIMESTAMP);
