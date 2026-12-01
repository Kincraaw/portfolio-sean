-- CreateTable
CREATE TABLE "skill" (
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "descriptionFr" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "skill_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "sectionHeading" (
    "section" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "highlight" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sectionHeading_pkey" PRIMARY KEY ("section","locale")
);

-- Reprend les compétences qui étaient écrites dans le code.
INSERT INTO "skill" ("slug", "name", "category", "descriptionFr", "descriptionEn", "position", "updatedAt") VALUES
('react', 'React.js', 'frontend', 'Ma bibliothèque principale côté front : je l’ai utilisée deux ans en alternance pour construire le dashboard client d’Alphalink.', 'My main front-end library: I used it for two years of work-study to build Alphalink’s customer dashboard.', 0, CURRENT_TIMESTAMP),
('nextjs', 'Next.js', 'frontend', 'Framework React pour créer des sites rapides, avec rendu serveur et routing intégré. Ce portfolio est construit avec.', 'React framework for fast websites, with server rendering and built-in routing. This portfolio is built with it.', 1, CURRENT_TIMESTAMP),
('typescript', 'TypeScript', 'language', 'JavaScript typé : moins de bugs, un code plus lisible et plus facile à maintenir.', 'Typed JavaScript: fewer bugs, and code that is easier to read and maintain.', 2, CURRENT_TIMESTAMP),
('javascript', 'JavaScript', 'language', 'Le langage du web, que j’utilise aussi bien pour des sites classiques que dans React.', 'The language of the web, which I use both for classic websites and inside React.', 3, CURRENT_TIMESTAMP),
('tailwind', 'Tailwind CSS', 'design', 'Framework CSS utilitaire pour des interfaces responsives et cohérentes, rapidement.', 'Utility-first CSS framework for responsive, consistent interfaces — fast.', 4, CURRENT_TIMESTAMP),
('html-css', 'HTML / CSS', 'frontend', 'Les fondations de toute page web : structure, mise en page et style.', 'The foundations of every web page: structure, layout and style.', 5, CURRENT_TIMESTAMP),
('php', 'PHP', 'backend', 'Langage côté serveur que j’utilise pour des sites dynamiques reliés à une base de données.', 'Server-side language I use for dynamic websites backed by a database.', 6, CURRENT_TIMESTAMP),
('sql', 'SQL', 'backend', 'Conception et interrogation de bases de données relationnelles.', 'Designing and querying relational databases.', 7, CURRENT_TIMESTAMP),
('git', 'Git / GitHub', 'tools', 'Versionnage du code, branches dédiées et travail en équipe sur GitHub (avec GitKraken).', 'Version control, feature branches and teamwork on GitHub (with GitKraken).', 8, CURRENT_TIMESTAMP),
('jira', 'JIRA', 'tools', 'Suivi de projet et organisation des tâches en méthode agile.', 'Project tracking and agile task management.', 9, CURRENT_TIMESTAMP),
('canva', 'Canva', 'design', 'Création de visuels et de supports de communication (webmarketing).', 'Designing visuals and marketing materials (web marketing).', 10, CURRENT_TIMESTAMP);
