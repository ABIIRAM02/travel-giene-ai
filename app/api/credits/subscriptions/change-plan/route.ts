import { NextRequest, NextResponse } from "next/server";

import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

import { getAuthenticatedUserId } from "@/utils/auth-check";
import { SUBSCRIPTION_PLANS } from "@/utils/constants";

import { UnauthorisedError } from "@/lib/errors/unauthorised-error";
import { NotFoundError } from "@/lib/errors/not-found-error";
import { ConflictError } from "@/lib/errors/conflict-error";
import { AppError } from "@/lib/errors/app-error";
import { BadRequestError } from "@/lib/errors/bad-request-error";

import { Plan, SubscriptionStatus } from "@/lib/generated/prisma/enums";

import { getUserById } from "@/services/server/user.service";
import { createActivity } from "@/services/server/activity.service";

export async function PATCH(request: NextRequest) {
  try {
    // 1. Authenticate user
    const userId = await getAuthenticatedUserId();

    if (!userId) {
      throw new UnauthorisedError("User not found");
    }

    // 2. Validate requested plan
    const requestedPlan = await request.json();

    if (requestedPlan !== Plan.EXPLORER && requestedPlan !== Plan.ADVENTURER) {
      throw new BadRequestError("Invalid subscription plan");
    }

    const selectedPlan =
      SUBSCRIPTION_PLANS[requestedPlan as keyof typeof SUBSCRIPTION_PLANS];

    // 3. Fetch user
    const user = await getUserById(userId);

    if (!user) {
      throw new NotFoundError("User not found");
    }

    if (user.plan === Plan.FREE) {
      throw new BadRequestError(
        "Please use the checkout API to subscribe to a paid plan",
      );
    }

    if (user.plan === requestedPlan) {
      throw new ConflictError("You are already subscribed to this plan");
    }

    const currentPlan = SUBSCRIPTION_PLANS[user.plan];
    const isUpgrade = selectedPlan.amount > currentPlan.amount;

    // 4. Get local subscription
    const localSubscription = user.subscription;

    if (
      !localSubscription?.stripeSubscriptionId ||
      (localSubscription.status !== SubscriptionStatus.ACTIVE &&
        localSubscription.status !== SubscriptionStatus.SCHEDULED_DOWNGRADE)
    ) {
      throw new NotFoundError("Active subscription not found");
    }

    // 5. Retrieve Stripe subscription
    const subscription = await stripe.subscriptions.retrieve(
      localSubscription.stripeSubscriptionId,
    );

    if (subscription.status !== "active") {
      throw new ConflictError("Your subscription is not currently active");
    }

    // Don't modify a subscription that already has a scheduled change.
    if (subscription.schedule) {
      throw new ConflictError(
        "Your subscription already has a scheduled change",
      );
    }

    const subscriptionItem = subscription.items.data[0];

    if (!subscriptionItem) {
      throw new Error("Subscription item not found");
    }

    // 6. Handle upgrade
    if (isUpgrade) {
      await stripe.subscriptions.update(subscription.id, {
        items: [
          {
            id: subscriptionItem.id,
            price: selectedPlan.stripePriceId,
            quantity: 1,
          },
        ],
        metadata: {
          ...subscription.metadata,
          plan: requestedPlan,
          currentPlanAmt: currentPlan.amount,
          currentPlanCredits: currentPlan.credits,
        },
        proration_behavior: "always_invoice",
        payment_behavior: "pending_if_incomplete",
      });

      await createActivity({
        userId,
        type: "SUBSCRIPTION",
        title: "Subscription Upgrade",
        subtitle: `${currentPlan.name} to ${selectedPlan.name}`,
      });

      return NextResponse.json({
        message: "Subscription upgrade initiated",
        plan: requestedPlan,
        changeType: "UPGRADE",
      });
    }

    // 7. Handle downgrade
    const schedule = await stripe.subscriptionSchedules.create({
      from_subscription: subscription.id,
    });

    try {
      const currentPhase = schedule.current_phase;

      if (!currentPhase) {
        throw new Error("Current subscription phase not found");
      }

      await stripe.subscriptionSchedules.update(schedule.id, {
        end_behavior: "release",
        phases: [
          {
            start_date: currentPhase.start_date,
            end_date: subscriptionItem.current_period_end,
            items: [
              {
                price: subscriptionItem.price.id,
                quantity: 1,
              },
            ],
            metadata: subscription.metadata,
          },
          {
            start_date: subscriptionItem.current_period_end,
            items: [
              {
                price: selectedPlan.stripePriceId,
                quantity: 1,
              },
            ],
            proration_behavior: "none",
            metadata: {
              ...subscription.metadata,
              plan: requestedPlan,
            },
          },
        ],
      });
    } catch (error) {
      // Avoid leaving an unnecessary schedule attached.
      try {
        await stripe.subscriptionSchedules.release(schedule.id);
      } catch (releaseError) {
        console.error("Failed to release subscription schedule:", releaseError);
      }

      throw error;
    }

    await createActivity({
      userId,
      type: "SUBSCRIPTION",
      title: "Subscription Downgrade",
      subtitle: `${currentPlan.name} to ${selectedPlan.name}`,
    });

    return NextResponse.json({
      message: "Downgrade scheduled",
      plan: requestedPlan,
      changeType: "DOWNGRADE",
      effectiveDate: new Date(subscriptionItem.current_period_end * 1000),
    });
  } catch (error) {
    console.error("Subscription plan change failed:", error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.statusCode },
      );
    }

    return NextResponse.json(
      { message: "Unable to change subscription plan" },
      { status: 500 },
    );
  }
}
