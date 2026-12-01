-- CreateTable
CREATE TABLE "timelineEntry" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "titleFr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "placeFr" TEXT NOT NULL,
    "placeEn" TEXT NOT NULL,
    "periodFr" TEXT NOT NULL,
    "periodEn" TEXT NOT NULL,
    "detailsFr" TEXT NOT NULL,
    "detailsEn" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "timelineEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "siteSettings" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "githubUsername" TEXT NOT NULL,
    "cvFile" TEXT NOT NULL,
    "cvIntroFr" TEXT NOT NULL,
    "cvIntroEn" TEXT NOT NULL,
    "contactIntroFr" TEXT NOT NULL,
    "contactIntroEn" TEXT NOT NULL,
    "subjectsFr" TEXT[],
    "subjectsEn" TEXT[],
    "descriptionFr" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "siteSettings_pkey" PRIMARY KEY ("id")
);

-- Reprend le parcours qui était écrit dans le code.
INSERT INTO "timelineEntry" ("id", "kind", "titleFr", "titleEn", "placeFr", "placeEn", "periodFr", "periodEn", "detailsFr", "detailsEn", "position") VALUES
('job-0', 'job', 'Alternant développeur web', 'Work-study web developer', 'Alphalink', 'Alphalink', 'Sept. 2023 — Août 2025', 'Sept. 2023 — Aug. 2025', 'Création du dashboard client de l’entreprise en React
Interfaces responsives stylisées avec Tailwind CSS
Versionnage sur le GitHub de l’entreprise, branches dédiées avec GitKraken
Écriture d’expressions régulières pour automatiser une fonction métier', 'Built the company’s customer dashboard in React
Responsive interfaces styled with Tailwind CSS
Version control on the company GitHub, feature branches with GitKraken
Wrote regular expressions to automate a business process', 0),
('job-1', 'job', 'Projets d’école', 'School projects', 'Ingetis', 'Ingetis', 'Sept. 2024 — Avr. 2025', 'Sept. 2024 — Apr. 2025', 'Site e-commerce inspiré de Nike (PHP, HTML, CSS, JavaScript, SQL)
Portfolio en HTML et CSS', 'E-commerce website inspired by Nike (PHP, HTML, CSS, JavaScript, SQL)
Portfolio in HTML and CSS', 1),
('job-2', 'job', 'Auxiliaire d’été', 'Summer assistant', 'BPI France — DSI', 'BPI France — IT department', 'Juil. 2023 — Août 2023', 'July 2023 — Aug. 2023', 'Participation aux réunions des développeurs
Participation aux réunions sur la sécurité informatique
Suivi et mise à jour de tableaux Excel', 'Attended developer team meetings
Attended IT security meetings
Tracked and updated Excel spreadsheets', 2),
('education-0', 'education', 'Bachelor Développement Fullstack', 'Bachelor’s in Fullstack Development', 'IPSSI — Grande école informatique', 'IPSSI — School of Computer Science', 'Depuis sept. 2025', 'Since Sept. 2025', '', '', 0),
('education-1', 'education', 'BTS — Brevet de Technicien Supérieur', 'BTS — Two-year higher technical degree', 'Aurlom / Ingetis', 'Aurlom / Ingetis', 'Sept. 2023 — Juin 2025', 'Sept. 2023 — June 2025', '', '', 1);
