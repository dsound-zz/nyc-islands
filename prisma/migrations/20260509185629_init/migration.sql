-- CreateTable
CREATE TABLE "islands" (
    "id" SERIAL NOT NULL,
    "pageid" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "visited" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "islands_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "islands_pageid_key" ON "islands"("pageid");
