import { AppError } from "@/lib/errors/app-error";
import { getTransactions } from "@/services/server/credit-transaction.service";
import { getAuthenticatedUserId } from "@/utils/auth-check";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const page = Number(request.nextUrl.searchParams.get("page") ?? 1);
  const limit = Number(request.nextUrl.searchParams.get("limit") ?? 10);

  try {
    const userId = await getAuthenticatedUserId();

    const creditTransactions = await getTransactions({userId, page, limit});

    return NextResponse.json(
      {
        message: "Sucessfull fetch",
        creditTransactions,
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
