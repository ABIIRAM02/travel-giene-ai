import { AppError } from "@/lib/errors/app-error";
import { CreditsUpdateError } from "@/lib/errors/credits-update-error";
import { getTransactionById } from "@/services/server/credit-transaction.service";
import { getAuthenticatedUserId } from "@/utils/auth-check";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const userId = await getAuthenticatedUserId();

    const transaction = await getTransactionById(userId, id);

    if (!transaction) {
      throw new CreditsUpdateError("Failed to update credits");
    }

    return NextResponse.json(
      {
        status: transaction ? "COMPLETED" : "PROCESSING",
        transaction,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json(
        {
          message: error.message,
        },
        {
          status: error.statusCode,
        },
      );
    }

    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
