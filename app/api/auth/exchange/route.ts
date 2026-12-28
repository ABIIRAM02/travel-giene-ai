import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { generateToken } from "@/lib/jwt";
import { setAuthCookie } from "@/utils/auth-cookie";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    // 1. Validate Google OAuth session
    if (
      !session?.user?.id ||
      session.provider !== "google"
    ) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 },
      );
    }

    // 2. Verify user still exists
    const user = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 },
      );
    }

    // 3. Generate application JWT
    const token = await generateToken(user.id);

    // 4. Set existing authentication cookie
    const response = NextResponse.json({
      message: "Authentication successful",
    });

    setAuthCookie(response, token);

    return response;
  } catch (error) {
    console.error("Google authentication exchange failed:", error);

    return NextResponse.json(
      { message: "Authentication failed" },
      { status: 500 },
    );
  }
}