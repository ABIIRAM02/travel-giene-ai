/*
  Warnings:

  - The values [FREE_ALLOCATION,SUBSCRIPTION_ALLOCATION] on the enum `CreditTransactionType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "CreditTransactionType_new" AS ENUM ('REGISTRATION', 'SUBSCRIPTION', 'PURCHASE', 'GENERATION', 'REFUND');
ALTER TABLE "CreditTransaction" ALTER COLUMN "type" TYPE "CreditTransactionType_new" USING ("type"::text::"CreditTransactionType_new");
ALTER TYPE "CreditTransactionType" RENAME TO "CreditTransactionType_old";
ALTER TYPE "CreditTransactionType_new" RENAME TO "CreditTransactionType";
DROP TYPE "public"."CreditTransactionType_old";
COMMIT;
