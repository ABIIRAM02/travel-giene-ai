

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { getAuthenticatedUserId } from "@/utils/auth-check";
import { AppError } from "@/lib/errors/app-error";
import { NotFoundError } from "@/lib/errors/not-found-error";
import { ConflictError } from "@/lib/errors/conflict-error";
import { SubscriptionStatus } from "@/lib/generated/prisma/enums";

export async function PATCH() {
  try {
    // 1. Authenticate user
    const userId = await getAuthenticatedUserId();

    // 2. Get local subscription
    const localSubscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!localSubscription?.stripeSubscriptionId) {
      throw new NotFoundError("No active subscription found.")
    }

    // 3. Retrieve Stripe subscription
    const subscription = await stripe.subscriptions.retrieve(
      localSubscription.stripeSubscriptionId,
    );

    // 4. Check subscription status
    if (
      subscription.status === "canceled" ||
      subscription.status === "incomplete_expired"
    ) {
      throw new ConflictError("This subscription has already ended. Please subscribe again.")
    }

    // 5. Check whether cancellation is scheduled
    if (!subscription.cancel_at_period_end) {
      // Keep local DB synchronized
      if (localSubscription.cancelAtPeriodEnd) {
        await prisma.subscription.update({
          where: { userId },
          data: { cancelAtPeriodEnd: false },
        });
      }

      throw new ConflictError("Your subscription is already active.")
    }

    // 6. Resume subscription in Stripe
    const updatedSubscription = await stripe.subscriptions.update(
      subscription.id,
      {
        cancel_at_period_end: false,
      },
    );

    // 7. Update local subscription
    await prisma.subscription.update({
      where: { userId },
      data: {
        cancelAtPeriodEnd: false,
        status: SubscriptionStatus.ACTIVE,
      },
    });

    // 8. Get subscription end date
    const currentPeriodEnd =
      updatedSubscription.items.data[0]?.current_period_end;

    return NextResponse.json({
      message: "Subscription resumed successfully.",
      cancelAtPeriodEnd: false,
      subscriptionEndsAt: currentPeriodEnd
        ? new Date(currentPeriodEnd * 1000).toISOString()
        : null,
    });
  } catch (error) {
    console.error("Resume subscription error:", error);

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
      { message: "Failed to resume subscription." },
      { status: 500 },
    );
  }
}