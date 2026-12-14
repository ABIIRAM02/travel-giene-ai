import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { addCredits } from "@/services/server/credit.service";
import {
  PaymentStatus,
  Plan,
  SubscriptionStatus,
} from "@/lib/generated/prisma/enums";
import { stripe } from "@/lib/stripe";
import { SUBSCRIPTION_PLANS } from "@/utils/constants";

function getSubscriptionIdFromInvoice(invoice: Stripe.Invoice): string {
  const parent: any = invoice.parent;

  if (parent?.type !== "subscription_details") {
    throw new Error(`Invoice ${invoice.id} is not a subscription invoice`);
  }

  const subscription = parent.subscription_details.subscription;

  return typeof subscription === "string" ? subscription : subscription.id;
}

function getCustomerId(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer,
): string {
  return typeof customer === "string" ? customer : customer.id;
}

function getSubscriptionPeriod(subscription: Stripe.Subscription) {
  const item = subscription.items.data[0];

  if (!item) {
    throw new Error(`No subscription items found: ${subscription.id}`);
  }

  return {
    currentPeriodStart: new Date(item.current_period_start * 1000),
    currentPeriodEnd: new Date(item.current_period_end * 1000),
  };
}

function mapSubscriptionStatus(
  status: Stripe.Subscription.Status,
): SubscriptionStatus {
  const statusMap: Record<string, SubscriptionStatus> = {
    active: SubscriptionStatus.ACTIVE,
    trialing: SubscriptionStatus.ACTIVE,
    canceled: SubscriptionStatus.CANCELED,
    past_due: SubscriptionStatus.PAST_DUE,
    unpaid: SubscriptionStatus.PAST_DUE,
    paused: SubscriptionStatus.PAST_DUE,
    incomplete: SubscriptionStatus.INCOMPLETE,
    incomplete_expired: SubscriptionStatus.EXPIRED,
  };

  const mappedStatus = statusMap[status];

  if (!mappedStatus) {
    throw new Error(`Unsupported Stripe subscription status: ${status}`);
  }

  return mappedStatus;
}

export async function handleSubscriptionInvoicePaid(
  invoice: Stripe.Invoice | any,
) {
  // 1. Get subscription ID
  const subscriptionId = getSubscriptionIdFromInvoice(invoice);

  // 2. Retrieve latest Stripe subscription
  const stripeSubscription =
    await stripe.subscriptions.retrieve(subscriptionId);

  const userId = stripeSubscription.metadata.userId;
  const plan = stripeSubscription.metadata.plan as Plan;
  const currentPlanAmt = stripeSubscription.metadata.currentPlanAmt;
  const currentPlanCredits = stripeSubscription.metadata.currentPlanCredits;

  if (!userId || !plan || !(plan in SUBSCRIPTION_PLANS)) {
    throw new Error(
      `Missing or invalid subscription metadata for ${subscriptionId}`,
    );
  }

  // 3. Get customer ID
  const customerId = getCustomerId(invoice.customer);

  // 4. Get subscription billing period
  const period = getSubscriptionPeriod(stripeSubscription);

  // 5. Map subscription status
  const subscriptionStatus = mapSubscriptionStatus(stripeSubscription.status);

  // 6. Create/update local subscription and payment
  await prisma.$transaction(async (tx) => {
    await tx.subscription.upsert({
      where: {
        stripeSubscriptionId: subscriptionId,
      },
      create: {
        userId,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        plan,
        status: subscriptionStatus,
        ...period,
        cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
      },
      update: {
        plan,
        status: subscriptionStatus,
        ...period,
        cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
      },
    });

    await tx.payment.upsert({
      where: {
        stripeInvoiceId: invoice.id,
      },
      create: {
        userId,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        stripeInvoiceId: invoice.id,
        amount: invoice.amount_paid,
        currency: invoice.currency.toUpperCase(),
        status: PaymentStatus.SUCCEEDED,
      },
      update: {
        amount: invoice.amount_paid,
        status: PaymentStatus.SUCCEEDED,
      },
    });
  });

  const isInitialSubscription = (invoice.billing_reason === "subscription_create");

  if (isInitialSubscription) {
    await prisma.user.update({
      where: { id: userId },
      data: { plan, isProfileUpdated: true },
    });
  }

  // 7. Allocate credits
  const isInitialOrRenewal =
    isInitialSubscription ||
    invoice.billing_reason === "subscription_cycle";

  const isUpgrade = invoice.billing_reason === "subscription_update";

  if (!isInitialOrRenewal && !isUpgrade) {
    console.log(
      `No subscription credits allocated for billing reason: ${invoice.billing_reason}`,
    );
    return;
  }

  const subscriptionPlan =
    SUBSCRIPTION_PLANS[plan as keyof typeof SUBSCRIPTION_PLANS];

  let creditsToAllocate = Number(subscriptionPlan.credits);

  if (isUpgrade) {
    const creditDifference =
      subscriptionPlan.credits - Number(currentPlanCredits);

    const priceDifference = subscriptionPlan.amount - Number(currentPlanAmt);

    if (creditDifference <= 0 || priceDifference <= 0) {
      console.log("No additional upgrade credits to allocate");
      return;
    }

    creditsToAllocate = Math.round(
      (creditDifference * invoice.amount_paid) / priceDifference,
    );
  }

  if (creditsToAllocate <= 0) {
    return;
  }

  await addCredits({
    userId,
    credits: creditsToAllocate,
    type: "SUBSCRIPTION",
    description: `${subscriptionPlan.name} subscription credits`,
    referenceId: `stripe-invoice:${invoice.id}`,
    amount: invoice.amount_paid,
  });
  console.log(
    `Allocated ${creditsToAllocate} subscription credits to user ${userId}`,
  );
}

export async function handleSubscriptionInvoiceFailed(
  invoice: Stripe.Invoice | any,
) {
  // 1. Identify subscription
  const subscriptionId = getSubscriptionIdFromInvoice(invoice);

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  const userId = subscription.metadata.userId;

  if (!userId) {
    throw new Error(`Missing userId metadata: ${subscriptionId}`);
  }

  const plan = subscription.metadata.plan as Plan;

  if (!plan || !(plan in SUBSCRIPTION_PLANS)) {
    throw new Error(`Invalid subscription plan: ${subscriptionId}`);
  }

  const customerId = getCustomerId(invoice.customer);
  const status = mapSubscriptionStatus(subscription.status);
  const period = getSubscriptionPeriod(subscription);

  // 2. Update subscription and payment
  await prisma.$transaction(async (tx) => {
    await tx.subscription.upsert({
      where: {
        stripeSubscriptionId: subscriptionId,
      },
      create: {
        userId,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        plan,
        status,
        ...period,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
      update: {
        status,
        ...period,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
    });

    await tx.payment.upsert({
      where: {
        stripeInvoiceId: invoice.id,
      },
      create: {
        userId,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        stripeInvoiceId: invoice.id,
        amount: invoice.amount_due,
        currency: invoice.currency.toUpperCase(),
        status: PaymentStatus.FAILED,
      },
      update: {
        amount: invoice.amount_due,
        status: PaymentStatus.FAILED,
      },
    });
  });

  console.log(`Subscription payment failed: ${invoice.id}`);
}

export async function handleSubscriptionUpdated(
  subscription: Stripe.Subscription,
) {
  // 1. Identify user and plan
  const userId = subscription.metadata.userId;
  const plan = subscription.metadata.plan as Plan;

  if (!userId) {
    throw new Error(`Missing userId metadata: ${subscription.id}`);
  }

  if (!plan || !(plan in SUBSCRIPTION_PLANS)) {
    throw new Error(`Invalid subscription plan: ${subscription.id}`);
  }

  const customerId = getCustomerId(subscription.customer);
  const status = mapSubscriptionStatus(subscription.status);
  const period = getSubscriptionPeriod(subscription);

  // 2. Check whether the subscription change is confirmed
  const isChangeConfirmed =
    status === SubscriptionStatus.ACTIVE && !subscription.pending_update;

  // 3. Update local subscription
  await prisma.$transaction(async (tx) => {
    const existingSubscription = await tx.subscription.findUnique({
      where: { userId },
    });

    // Prevent old subscription events from overwriting newer subscriptions
    if (
      existingSubscription &&
      existingSubscription.stripeSubscriptionId !== subscription.id
    ) {
      return;
    }

    await tx.subscription.upsert({
      where: {
        stripeSubscriptionId: subscription.id,
      },

      create: {
        userId,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscription.id,
        plan,
        status,
        ...period,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },

      update: {
        ...(isChangeConfirmed && { plan }),
        status,
        ...period,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
    });

    // 4. Update user plan only after confirmation
    if (isChangeConfirmed) {
      await tx.user.update({
        where: { id: userId },
        data: { plan },
      });
    }
  });

  console.log(`Subscription updated: ${subscription.id}`);
}

export async function handleSubscriptionDeleted(
  subscription: Stripe.Subscription,
) {
  // 1. Identify user
  const userId = subscription.metadata.userId;

  if (!userId) {
    throw new Error(`Missing userId metadata: ${subscription.id}`);
  }

  await prisma.$transaction(async (tx) => {
    const existingSubscription = await tx.subscription.findUnique({
      where: { userId },
    });

    // Avoid an old subscription deletion affecting a newer subscription.
    if (
      !existingSubscription ||
      existingSubscription.stripeSubscriptionId !== subscription.id
    ) {
      return;
    }

    // 2. Mark subscription as canceled
    await tx.subscription.update({
      where: {
        stripeSubscriptionId: subscription.id,
      },
      data: {
        status: SubscriptionStatus.CANCELED,
        cancelAtPeriodEnd: false,
      },
    });

    // 3. Move user to FREE and clear subscription credits
    await tx.user.update({
      where: { id: userId },
      data: {
        plan: Plan.FREE,
        subscriptionCredits: 0,
      },
    });
  });

  console.log(`Subscription deleted: ${subscription.id}`);
}
