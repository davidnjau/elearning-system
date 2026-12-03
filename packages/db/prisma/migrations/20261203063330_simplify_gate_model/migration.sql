/*
  Warnings:

  - You are about to drop the column `learnerNote` on the `Gate` table. All the data in the column will be lost.
  - You are about to drop the column `minScorePct` on the `Gate` table. All the data in the column will be lost.
  - You are about to drop the column `quizId` on the `Gate` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Gate" DROP CONSTRAINT "Gate_quizId_fkey";

-- AlterTable
ALTER TABLE "Gate" DROP COLUMN "learnerNote",
DROP COLUMN "minScorePct",
DROP COLUMN "quizId";
