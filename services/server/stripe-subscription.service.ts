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

function getLocalSubscriptionStatus(
  subscription: Stripe.Subscription,
): SubscriptionStatus {
  const status = mapSubscriptionStatus(subscription.status);

  if (
    status === SubscriptionStatus.ACTIVE &&
    subscription.cancel_at_period_end
  ) {
    return SubscriptionStatus.SCHEDULED_CANCELLATION;
  }

  return status;
}

function getPlanFromPriceId(priceId: string): Plan | undefined {
  return Object.entries(SUBSCRIPTION_PLANS).find(
    ([, config]) => config.stripePriceId === priceId,
  )?.[0] as Plan | undefined;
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

  const isInitialSubscription =
    invoice.billing_reason === "subscription_create";

  if (isInitialSubscription) {
    await prisma.user.update({
      where: { id: userId },
      data: { plan, isProfileUpdated: true },
    });
  }

  // 7. Allocate credits
  const isInitialOrRenewal =
    isInitialSubscription || invoice.billing_reason === "subscription_cycle";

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

export async function handleSubscriptionInvoiceFailed(invoice: Stripe.Invoice) {
  // 1. Retrieve the latest invoice from Stripe
  const latestInvoice = await stripe.invoices.retrieve(invoice.id);

  // A payment might have succeeded after the failure event was created.
  if (latestInvoice.status === "paid") {
    console.log(
      `Invoice ${latestInvoice.id} is already paid. Skipping failure handler.`,
    );
    return;
  }

  // 2. Identify subscription
  const subscriptionId = getSubscriptionIdFromInvoice(latestInvoice);

  // 3. Retrieve latest Stripe subscription
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  const userId = subscription.metadata.userId;

  if (!userId) {
    throw new Error(`Missing userId metadata: ${subscriptionId}`);
  }

  const plan = subscription.metadata.plan as Plan;

  if (!plan || !(plan in SUBSCRIPTION_PLANS)) {
    throw new Error(`Invalid subscription plan: ${subscriptionId}`);
  }

  const customer = latestInvoice.customer;

  if (!customer) {
    throw new Error(`Missing customer for invoice: ${latestInvoice.id}`);
  }

  const customerId = getCustomerId(customer);
  const status = mapSubscriptionStatus(subscription.status);
  const period = getSubscriptionPeriod(subscription);

  // 4. Update subscription and payment atomically
  await prisma.$transaction(
    async (tx) => {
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

      // 5. Check existing payment
      const existingPayment = await tx.payment.findUnique({
        where: {
          stripeInvoiceId: latestInvoice.id,
        },
      });

      // Never downgrade a successful payment
      if (existingPayment?.status === PaymentStatus.SUCCEEDED) {
        console.log(
          `Payment ${latestInvoice.id} is already successful. Skipping failure update.`,
        );
        return;
      }

      // 6. Create or update failed payment
      if (!existingPayment) {
        await tx.payment.create({
          data: {
            userId,
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscriptionId,
            stripeInvoiceId: latestInvoice.id,
            amount: latestInvoice.amount_due,
            currency: latestInvoice.currency.toUpperCase(),
            status: PaymentStatus.FAILED,
          },
        });
      } else {
        await tx.payment.update({
          where: {
            stripeInvoiceId: latestInvoice.id,
          },
          data: {
            amount: latestInvoice.amount_due,
            status: PaymentStatus.FAILED,
          },
        });
      }
    },
    {
      isolationLevel: "Serializable",
      maxWait: 10000,
      timeout: 15000,
    },
  );

  console.log(`Subscription payment failed: ${latestInvoice.id}`);
}

export async function handleSubscriptionUpdated(
  subscription: Stripe.Subscription,
) {
  // 1. Identify user
  const userId = subscription.metadata.userId;

  if (!userId) {
    throw new Error(`Missing userId metadata: ${subscription.id}`);
  }

  const customerId = getCustomerId(subscription.customer);
  const period = getSubscriptionPeriod(subscription);

  // 2. Identify current plan using active Stripe Price ID
  const activePriceId = subscription.items.data[0]?.price.id;

  if (!activePriceId) {
    throw new Error(`Missing subscription price: ${subscription.id}`);
  }

  const activePlan = getPlanFromPriceId(activePriceId);

  if (!activePlan || activePlan === Plan.FREE) {
    throw new Error(`Invalid subscription price: ${activePriceId}`);
  }

  // 3. Determine local subscription status
  let status = getLocalSubscriptionStatus(subscription);

  // 4. Detect scheduled downgrade from Stripe Schedule
  if (status === SubscriptionStatus.ACTIVE && subscription.schedule) {
    const scheduleId =
      typeof subscription.schedule === "string"
        ? subscription.schedule
        : subscription.schedule.id;

    const schedule = await stripe.subscriptionSchedules.retrieve(scheduleId);

    const currentPhase = schedule.current_phase;

    if (currentPhase) {
      const nextPhase = schedule.phases.find(
        (phase) => phase.start_date >= currentPhase.end_date,
      );

      if (nextPhase) {
        const nextPrice = nextPhase.items[0]?.price;

        const nextPriceId =
          typeof nextPrice === "string" ? nextPrice : nextPrice?.id;

        if (nextPriceId) {
          const nextPlan = getPlanFromPriceId(nextPriceId);

          if (
            nextPlan &&
            SUBSCRIPTION_PLANS[nextPlan as keyof typeof SUBSCRIPTION_PLANS]
              .amount <
              SUBSCRIPTION_PLANS[activePlan as keyof typeof SUBSCRIPTION_PLANS]
                .amount
          ) {
            status = SubscriptionStatus.SCHEDULED_DOWNGRADE;
          }
        }
      }
    }
  }

  // 5. Check whether the subscription change is confirmed
  const isChangeConfirmed =
    status === SubscriptionStatus.ACTIVE && !subscription.pending_update;

  // 6. Update local subscription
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
        plan: activePlan,
        status,
        ...period,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },

      update: {
        ...(isChangeConfirmed && { plan: activePlan }),
        status,
        ...period,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
    });

    // 7. Update user plan only after confirmation
    if (isChangeConfirmed) {
      await tx.user.update({
        where: { id: userId },
        data: {
          plan: activePlan,
        },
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

  await prisma.$transaction(
    async (tx) => {
      // 2. Find the user's current subscription
      const existingSubscription = await tx.subscription.findUnique({
        where: { userId },
      });

      // 3. Ignore old subscription deletion events
      if (
        !existingSubscription ||
        existingSubscription.stripeSubscriptionId !== subscription.id
      ) {
        console.log(
          `Ignoring deletion for outdated subscription: ${subscription.id}`,
        );
        return;
      }

      // 4. Mark subscription as canceled
      await tx.subscription.updateMany({
        where: {
          userId,
          stripeSubscriptionId: subscription.id,
        },
        data: {
          status: SubscriptionStatus.CANCELED,
          cancelAtPeriodEnd: false,
        },
      });

      // 5. Move user to FREE and clear subscription credits
      await tx.user.update({
        where: { id: userId },
        data: {
          plan: Plan.FREE,
          subscriptionCredits: 0,
        },
      });
    },
    {
      isolationLevel: "Serializable",
      maxWait: 10000,
      timeout: 15000,
    },
  );

  console.log(`Subscription deleted: ${subscription.id}`);
}
