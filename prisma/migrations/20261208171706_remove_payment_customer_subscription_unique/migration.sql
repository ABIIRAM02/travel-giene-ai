-- DropIndex
DROP INDEX "Payment_stripeCustomerId_key";

-- DropIndex
DROP INDEX "Payment_stripeSubscriptionId_key";

-- CreateIndex
CREATE INDEX "Payment_stripeCustomerId_idx" ON "Payment"("stripeCustomerId");

-- CreateIndex
CREATE INDEX "Payment_stripeSubscriptionId_idx" ON "Payment"("stripeSubscriptionId");
