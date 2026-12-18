/*
  Warnings:

  - Added the required column `creditChanges` to the `CreditTransaction` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "CreditTransaction" ADD COLUMN     "creditChanges" INTEGER NOT NULL;
