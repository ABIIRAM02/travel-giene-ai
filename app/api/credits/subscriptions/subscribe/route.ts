import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

import { getAuthenticatedUserId } from "@/utils/auth-check";
import { PaymentStatus } from "@/lib/generated/prisma/enums";
import { SUBSCRIPTION_PLANS } from "@/utils/constants";
import { NotFoundError } from "@/lib/errors/not-found-error";
import { ConflictError } from "@/lib/errors/conflict-error";
import { AppError } from "@/lib/errors/app-error";
import { createActivity } from "@/services/server/activity.service";

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user
    const userId = await getAuthenticatedUserId();

    // 2. Validate request body
    const body = await request.json();

    const validation = ["EXPLORER", "ADVENTURER"].includes(body);

    if (!validation) {
      return NextResponse.json(
        { message: "Invalid subscription plan" },
        { status: 400 },
      );
    }

    const plan = body as keyof typeof SUBSCRIPTION_PLANS;

    // 3. Fetch user and existing subscription
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        subscription: true,
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    // 4. Prevent duplicate subscriptions
    if (
      user.subscription &&
      ["ACTIVE", "PAST_DUE", "INCOMPLETE"].includes(user.subscription.status)
    ) {
      throw new ConflictError("You already have an existing subscription");
    }

    // 5. Get selected plan configuration
    const selectedPlan = SUBSCRIPTION_PLANS[plan];

    // 6. Find an existing Stripe Customer ID
    const previousPayment = await prisma.payment.findFirst({
      where: {
        userId: user.id,
        stripeCustomerId: {
          not: null,
        },
      },
      select: {
        stripeCustomerId: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    let customerId = previousPayment?.stripeCustomerId;

    // 7. Create Stripe Customer if one doesn't exist
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: {
          userId: user.id,
        },
      });

      customerId = customer.id;
    }

    // 8. Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",

      customer: customerId,

      client_reference_id: user.id,

      line_items: [
        {
          price: selectedPlan.stripePriceId,
          quantity: 1,
        },
      ],

      metadata: {
        userId: user.id,
        plan,
      },

      subscription_data: {
        metadata: {
          userId: user.id,
          plan,
        },
      },

      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing`,
    });

    // 9. Create Payment record
    await prisma.payment.create({
      data: {
        userId: user.id,
        stripeSessionId: session.id,
        stripeCustomerId: customerId,
        amount: selectedPlan.amount,
        currency: "INR",
        status: PaymentStatus.PENDING,
      },
    });

    //10. activity record
    await createActivity({
      userId,
      type: "SUBSCRIPTION",
      title: "Subscription",
      subtitle: `${selectedPlan.name} plan . ₹${selectedPlan.amount}`,
    });

    // 11. Return Checkout URL
    return NextResponse.json({
      checkoutUrl: session.url,
    });
  } catch (error) {
    console.error("[SUBSCRIPTION_CHECKOUT_ERROR]", error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.statusCode },
      );
    }

    return NextResponse.json(
      { message: "Something went wrong while creating checkout" },
      { status: 500 },
    );
  }
}
