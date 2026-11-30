-- CreateTable
CREATE TABLE "heroContent" (
    "locale" TEXT NOT NULL,
    "availability" TEXT NOT NULL,
    "hello" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "roleAccent" TEXT NOT NULL,
    "roleEnd" TEXT NOT NULL,
    "intro" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "heroContent_pkey" PRIMARY KEY ("locale")
);
