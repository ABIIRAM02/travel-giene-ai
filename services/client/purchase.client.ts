import { CreditTransactionType } from "@/lib/generated/prisma/enums";
import { api } from "@/utils/api";

interface PurchaseRes {
    checkoutUrl: string
}

export async function purchaseCredits(
  idempotencyKey: string,
  packName: string,
) {
  return api<PurchaseRes>("/api/credits/purchase", {
    method: "POST",
    body: JSON.stringify({ idempotencyKey, packName }),
  });
}
