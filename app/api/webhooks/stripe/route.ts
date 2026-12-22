import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { fulfillCreditPurchase } from "@/services/server/stripe-credit.service";
import {
  handleSubscriptionDeleted,
  handleSubscriptionInvoiceFailed,
  handleSubscriptionInvoicePaid,
  handleSubscriptionUpdated,
} from "@/services/server/stripe-subscription.service";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { message: "Missing Stripe signature" },
      { status: 400 },
    );
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (error) {
    console.error("Webhook signature verification failed:", error);

    return NextResponse.json(
      { message: "Invalid webhook signature" },
      { status: 400 },
    );
  }

  try {
    switch (event.type) {
      // One-time credit purchases
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;

        if (session.mode === "payment") {
          await fulfillCreditPurchase(session);
        }

        if (session.mode === "subscription") {
          const subscriptionId = session.subscription;

          if (typeof subscriptionId === "string") {
            await prisma.payment.update({
              where: {
                stripeSessionId: session.id,
              },
              data: {
                stripeSubscriptionId: subscriptionId,
              },
            });
          }
        }

        break;
      }

      // Subscription payments
      case "invoice.paid": {
        await handleSubscriptionInvoicePaid(event.data.object);
        break;
      }

      case "invoice.payment_failed": {
        await handleSubscriptionInvoiceFailed(event.data.object);
        break;
      }

      // Subscription lifecycle
      case "customer.subscription.updated": {
        await handleSubscriptionUpdated(event.data.object);
        break;
      }

      case "customer.subscription.deleted": {
        await handleSubscriptionDeleted(event.data.object);
        break;
      }

      // Existing credit purchase events
      case "checkout.session.async_payment_failed": {
        console.log("Asynchronous payment failed:", event.data.object.id);
        break;
      }

      case "checkout.session.expired": {
        console.log("Checkout session expired:", event.data.object.id);
        break;
      }

      default:
        console.log(`Unhandled event: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook processing failed:", error);

    return NextResponse.json(
      { message: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
