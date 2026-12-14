

import { addCredits } from "@/services/server/credit.service";
import { CREDIT_PACKS } from "@/utils/constants";
import Stripe from "stripe";

export async function fulfillCreditPurchase(
  session: Stripe.Checkout.Session,
) {
  // Verify payment
  if (session.payment_status !== "paid") {
    console.log("Payment not completed:", session.id);
    return;
  }

  // Ensure this is a one-time payment
  if (session.mode !== "payment") {
    return;
  }

  const { userId, packName } = session.metadata ?? {};

  if (
    !userId ||
    !packName ||
    !Object.hasOwn(CREDIT_PACKS, packName)
  ) {
    throw new Error("Invalid Checkout Session metadata");
  }

  const pack = CREDIT_PACKS[packName as keyof typeof CREDIT_PACKS];

  // Verify payment amount
  if (
    session.amount_total !== pack.amount ||
    session.currency !== "inr"
  ) {
    throw new Error("Payment amount mismatch");
  }

  const transaction = await addCredits({
    userId,
    credits: pack.credits,
    type: "PURCHASE",
    description: pack.name,
    referenceId: `stripe_session_id:${session.id}`,
    amount: pack.amount,
  });

  console.log("Credits allocated: ", transaction.id);

  return transaction;
}