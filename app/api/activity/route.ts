import { NextRequest, NextResponse } from "next/server";

import { getAuthenticatedUserId } from "@/utils/auth-check";
import { getRecentActivity } from "@/services/server/activity.service";

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId();

    const searchParams = request.nextUrl.searchParams;

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = 5;

    const recentActivity = await getRecentActivity({userId, page, limit})

    return NextResponse.json({
      message: "Successfull recent activity fetch",
      recentActivity,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch activities" },
      { status: 500 },
    );
  }
}
