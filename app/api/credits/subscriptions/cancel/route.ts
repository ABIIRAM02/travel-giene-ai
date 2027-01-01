import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { getAuthenticatedUserId } from "@/utils/auth-check";
import { SubscriptionStatus } from "@/lib/generated/prisma/enums";
import { NotFoundError } from "@/lib/errors/not-found-error";
import { ConflictError } from "@/lib/errors/conflict-error";
import { AppError } from "@/lib/errors/app-error";
import { createActivity } from "@/services/server/activity.service";

export async function POST() {
  try {
    // 1. Authenticate user
    const userId = await getAuthenticatedUserId();

    // 2. Find user's subscription
    const localSubscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!localSubscription || !localSubscription.stripeSubscriptionId) {
      throw new NotFoundError("No active subscription found.");
    }

    if (
      localSubscription.status === SubscriptionStatus.CANCELED ||
      localSubscription.status === SubscriptionStatus.EXPIRED
    ) {
      throw new ConflictError("Your subscription is already canceled.");
    }

    // 3. Retrieve latest Stripe subscription
    const subscription = await stripe.subscriptions.retrieve(
      localSubscription.stripeSubscriptionId,
    );

    if (
      subscription.status === "canceled" ||
      subscription.status === "incomplete_expired"
    ) {
      throw new ConflictError("Your subscription is no longer active.");
    }

    // 4. Check if cancellation is already scheduled
    if (subscription.cancel_at_period_end) {
      return NextResponse.json({
        message: "Subscription cancellation is already scheduled.",
        cancelAtPeriodEnd: true,
        subscriptionEndsAt:
          new Date(
            subscription.items.data[0].current_period_end * 1000,
          ).toISOString() ?? null,
      });
    }

    // 5. Release an existing subscription schedule
    if (subscription.schedule) {
      const scheduleId =
        typeof subscription.schedule === "string"
          ? subscription.schedule
          : subscription.schedule.id;

      const schedule = await stripe.subscriptionSchedules.retrieve(scheduleId);

      if (schedule.status === "active" || schedule.status === "not_started") {
        await stripe.subscriptionSchedules.release(scheduleId);
      }
    }

    // 6. Schedule cancellation at the end of current period
    const updatedSubscription = await stripe.subscriptions.update(
      subscription.id,
      {
        cancel_at_period_end: true,
      },
    );

    // 7. Update local subscription
    await prisma.subscription.update({
      where: {
        stripeSubscriptionId: subscription.id,
      },
      data: {
        cancelAtPeriodEnd: true,
        status: SubscriptionStatus.SCHEDULED_CANCELLATION,
      },
    });

    await createActivity({
      userId,
      type: "SUBSCRIPTION",
      title: "Subscription Cancellation",
      subtitle: subscription.metadata.plan,
    });

    return NextResponse.json({
      message: "Subscription cancellation scheduled successfully.",
      cancelAtPeriodEnd: updatedSubscription.cancel_at_period_end,
      subscriptionEndsAt:
        new Date(
          updatedSubscription.items.data[0].current_period_end * 1000,
        ).toISOString() ?? null,
    });
  } catch (error) {
    console.error("Subscription cancellation error:", error);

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
      { message: "Unable to cancel subscription. Please try again." },
      { status: 500 },
    );
  }
}
