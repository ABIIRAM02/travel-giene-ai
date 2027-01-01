import { AppError } from "@/lib/errors/app-error";
import { prisma } from "@/lib/prisma";
import { recentTripsSelect } from "@/lib/prisma-selects";
import { getRecentTrips } from "@/services/server/trip.service";
import { getAuthenticatedUserId } from "@/utils/auth-check";
import { NextResponse } from "next/server";


export async function GET() {
  try {
    const userId = await getAuthenticatedUserId();

    const { recentTrips, totalTrips } = await getRecentTrips(userId);

    return NextResponse.json(
      {
        message: "Sucessfull fetch",
        recentTrips,
        totalTrips
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log({error})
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