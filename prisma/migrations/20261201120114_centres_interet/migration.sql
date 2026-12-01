-- CreateTable
CREATE TABLE "interest" (
    "id" TEXT NOT NULL,
    "labelFr" TEXT NOT NULL,
    "labelEn" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "interest_pkey" PRIMARY KEY ("id")
);

-- Reprend les centres d'intérêt qui étaient écrits dans le code.
INSERT INTO "interest" ("id", "labelFr", "labelEn", "icon", "position") VALUES
('interest-0', 'Voyages', 'Travel', 'plane', 0),
('interest-1', 'Jeux vidéo', 'Video games', 'gamepad', 1),
('interest-2', 'Informatique', 'Computing', 'laptop', 2);
