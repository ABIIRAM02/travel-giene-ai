import { stripe } from "@/lib/stripe";
import { createActivity } from "@/services/server/activity.service";
import { getAuthenticatedUserId } from "@/utils/auth-check";
import { CREDIT_PACKS } from "@/utils/constants";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId();

    const body = await request.json();
    const { idempotencyKey, packName } = body;

    if (typeof idempotencyKey !== "string" || !idempotencyKey.trim()) {
      return NextResponse.json(
        { message: "Idempotency key is required" },
        { status: 400 },
      );
    }

    if (
      typeof packName !== "string" ||
      !Object.hasOwn(CREDIT_PACKS, packName)
    ) {
      return NextResponse.json(
        { message: "Invalid credit pack" },
        { status: 400 },
      );
    }

    const pack = CREDIT_PACKS[packName as keyof typeof CREDIT_PACKS];

    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",

        line_items: [
          {
            price_data: {
              currency: "inr",
              product_data: {
                name: pack.name,
                description: `${pack.credits} Trip Genie credits`,
              },
              unit_amount: pack.amount,
            },
            quantity: 1,
          },
        ],

        metadata: {
          userId,
          packName,
          credits: String(pack.credits),
          idempotencyKey,
        },

        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?stripe_session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing`,
      },
      {
        idempotencyKey: `credit-purchase:${userId}:${idempotencyKey}`,
      },
    );

    await createActivity({
      userId,
      type: "CREDIT",
      title: "Credit Purchase",
      subtitle: `${pack.credits} credits . ₹${pack.amount / 100}` ,
    });

    return NextResponse.json({
      checkoutUrl: session.url,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Unable to create checkout session" },
      { status: 500 },
    );
  }
}
