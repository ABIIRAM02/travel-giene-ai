import { generateItinerary } from "@/lib/ai/itinerary";
import { validateGeneratedItinerary } from "@/lib/ai/validate-itinerary";
import { AppError } from "@/lib/errors/app-error";
import { createActivity } from "@/services/server/activity.service";
import { deductCredits, refundCredits } from "@/services/server/credit.service";
import {
  updateItinerary,
  updateItineraryStatusAsFailed,
  updateItineraryStatusAsGenerating,
} from "@/services/server/itinerary.service";
import { updateTrip } from "@/services/server/trip.service";
import { getAuthenticatedUserId } from "@/utils/auth-check";
import { ITINERARY_GENERATION_COST } from "@/utils/constants";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const generationAttemptId = crypto.randomUUID();

  let userId;

  let generationTransactionId: string | null = null;

  let itineraryData;

  try {
    userId = await getAuthenticatedUserId();

    const transaction = await deductCredits(
      userId,
      ITINERARY_GENERATION_COST,
      generationAttemptId,
    );

    generationTransactionId = transaction.id;

    const tripData: any = await updateItineraryStatusAsGenerating(id, userId);

    const { itinerary, weather } = await generateItinerary({
      trip: tripData,
      abortSignal: request.signal,
    });

    itineraryData = itinerary;

    const itineraryValidation = validateGeneratedItinerary(itinerary, tripData);

    if (!itineraryValidation.valid) {
      throw new Error(itineraryValidation.errors.join(", "));
    }

    await updateTrip(id, userId, { title : itinerary.mainTitle })

    await updateItinerary(id, userId, itinerary, weather);

    await createActivity({
      userId,
      type: "ITINERARY",
      title: "Generated Itinerary",
      subtitle: itinerary.mainTitle,
    });

    return NextResponse.json(
      {
        message: "Itinerary generated successfully",
        itinerary,
        weather,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log({ error });

    if (userId) {
      try {
        await updateItineraryStatusAsFailed(id, userId);
        await createActivity({
          userId,
          type: "ITINERARY",
          title: "Itinerary Generation Failed",
          subtitle: itineraryData?.mainTitle || "--",
        });
      } catch (statusError) {
        console.error("Failed to update itinerary status:", statusError);
      }

      if (generationTransactionId) {
        try {
          await refundCredits(userId, generationTransactionId);
        } catch (statusError) {
          console.error("Failed to refund credits:", statusError);
        }
      }
    }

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
