import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { getAuthenticatedUserId } from "@/utils/auth-check";
import { AppError } from "@/lib/errors/app-error";
import { NotFoundError } from "@/lib/errors/not-found-error";
import { ConflictError } from "@/lib/errors/conflict-error";
import { SubscriptionStatus } from "@/lib/generated/prisma/enums";
import { createActivity } from "@/services/server/activity.service";

export async function PATCH() {
  try {
    // 1. Authenticate user
    const userId = await getAuthenticatedUserId();

    // 2. Get local subscription
    const localSubscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!localSubscription?.stripeSubscriptionId) {
      throw new NotFoundError("No active subscription found.");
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
      throw new ConflictError(
        "This subscription has already ended. Please subscribe again.",
      );
    }

    // 5. Handle scheduled downgrade
    if (localSubscription.status === SubscriptionStatus.SCHEDULED_DOWNGRADE) {
      const scheduleId =
        typeof subscription.schedule === "string"
          ? subscription.schedule
          : subscription.schedule?.id;

      if (!scheduleId) {
        throw new ConflictError("No scheduled downgrade found on Stripe.");
      }

      // Release scheduled downgrade
      await stripe.subscriptionSchedules.release(scheduleId);

      return NextResponse.json({
        message: "Your subscription has been resumed successfully.",
        cancelAtPeriodEnd: false,
      });
    }

    // 6. Handle scheduled cancellation
    if (
      localSubscription.status === SubscriptionStatus.SCHEDULED_CANCELLATION
    ) {
      if (!subscription.cancel_at_period_end) {
        throw new ConflictError("Your subscription is already active.");
      }

      // Resume subscription in Stripe
      const updatedSubscription = await stripe.subscriptions.update(
        subscription.id,
        {
          cancel_at_period_end: false,
        },
      );

      return NextResponse.json({
        message: "Subscription resumed successfully.",
        cancelAtPeriodEnd: false,
        subscriptionEndsAt: updatedSubscription.items.data[0]
          ?.current_period_end
          ? new Date(
              updatedSubscription.items.data[0].current_period_end * 1000,
            ).toISOString()
          : null,
      });
    }

    // 7. Already active
    if (!subscription.cancel_at_period_end) {
      throw new ConflictError("Your subscription is already active.");
    }

    // 8. Fallback: Resume subscription in Stripe
    const updatedSubscription = await stripe.subscriptions.update(
      subscription.id,
      {
        cancel_at_period_end: false,
      },
    );

    await createActivity({
      userId,
      type: "SUBSCRIPTION",
      title: "Resume Subscription",
      subtitle: subscription.metadata.plan,
    });

    return NextResponse.json({
      message: "Subscription resumed successfully.",
      cancelAtPeriodEnd: false,
      subscriptionEndsAt: updatedSubscription.items.data[0]?.current_period_end
        ? new Date(
            updatedSubscription.items.data[0].current_period_end * 1000,
          ).toISOString()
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
