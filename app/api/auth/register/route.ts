import { NextResponse } from "next/server";

import { registerSchema } from "@/validators/auth.schema";
import { formatZodErrors } from "@/lib/validation";
import { registerUser } from "@/services/server/auth.service";
import { AppError } from "@/lib/errors/app-error";
import { setAuthCookie } from "@/utils/auth-cookie";
import { generateToken } from "@/lib/jwt";
import { addCredits } from "@/services/server/credit.service";
import { FREE_ALLOCATION_CREDITS } from "@/utils/constants";
import { CreditTransactionType } from "@/lib/generated/prisma/enums";

export async function POST(request: Request) {
  try {
    const userData = await request.json();
    const validationResult = registerSchema.safeParse(userData);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          errors: formatZodErrors(validationResult.error.issues),
        },
        {
          status: 400,
        },
      );
    }

    const user = await registerUser(validationResult.data);

    const token = await generateToken(user.id);

    const response = NextResponse.json(
      {
        message: "Registration successful",
        user,
      },
      {
        status: 201,
      },
    );

    setAuthCookie(response, token);

    return response;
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
