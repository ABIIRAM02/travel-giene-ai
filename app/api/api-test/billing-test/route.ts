import { addCredits } from "@/services/server/credit.service";
import { getAuthenticatedUserId } from "@/utils/auth-check";
import { CREDIT_PACKS } from "@/utils/constants";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { message: "Not available in production" },
        { status: 403 },
      );
    }   

    const userId = await getAuthenticatedUserId();

    const body = await request.json();
    const { idempotencyKey, packName } = body;

    if (typeof idempotencyKey !== "string" || !idempotencyKey.trim()) {
      return NextResponse.json(
        { message: "Idempotency key is required" },
        { status: 400 },
      );
    }

    if (!packName || !(packName in CREDIT_PACKS)) {
      return NextResponse.json(
        { message: "Invalid credit pack" },
        { status: 400 },
      );
    }

    const pack = CREDIT_PACKS[packName as keyof typeof CREDIT_PACKS];

    const transaction = await addCredits({
      userId,
      credits: pack.credits,
      type: "PURCHASE",
      description: pack.name,
      referenceId: `credit-purchase:${idempotencyKey}`,
      amount: pack.amount,
    });

    return NextResponse.json({
      message: "Credits added successfully",
      user: transaction,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Unable to process credit purchase" },
      { status: 500 },
    );
  }
}
