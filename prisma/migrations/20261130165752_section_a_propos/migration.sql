-- CreateTable
CREATE TABLE "aboutContent" (
    "locale" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "highlight" TEXT NOT NULL,
    "p1" TEXT NOT NULL,
    "p2" TEXT NOT NULL,
    "p3" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "qualities" TEXT[],
    "languages" TEXT[],
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "aboutContent_pkey" PRIMARY KEY ("locale")
);
