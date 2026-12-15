"use client";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  cancelSubscription,
  changeSubscription,
  manageSubscription,
} from "@/services/client/subscripe.client";
import { useEffect, useRef, useState } from "react";
import BillingModal from "./billing-modal";
import { SUBSCRIPTION_PLANS } from "@/utils/constants";
import { appToast } from "../ui/toaster";
import { capitaliseString, formattedDate } from "@/utils/helpers";
import { appToastError } from "@/lib/errors/toast-error";
import { useUserPoll } from "@/hooks/use-user-poll";
import { setIsUserNotified } from "@/redux/slices/auth.slice";
import dynamic from "next/dynamic";
import { updateUserById } from "@/services/client/auth.client";

const AvailablePlanAction = dynamic<{ actionText: string }>(
  () =>
    Promise.resolve(function AvailablePlanAction({
      actionText,
    }: {
      actionText: string;
    }) {
      const user = useAppSelector((state) => state.auth.user) as any;

      const { plan, isProfileUpdated } = user || { isProfileUpdated: false };

      const currentPlan = plan;

      const actionTextInUpperCase = actionText.toLocaleUpperCase();

      const planDetails =
        SUBSCRIPTION_PLANS[
          actionTextInUpperCase as keyof typeof SUBSCRIPTION_PLANS
        ];

      const [enableUserPoll, setEnableUserPoll] = useState<boolean>(false);
      const [selectedPack, setSelectedPack] = useState<{
        title: string;
        description: string;
        action: string | null;
        actionText: string;
      } | null>(null);

      useUserPoll(enableUserPoll, setEnableUserPoll);

      console.log({actionTextInUpperCase, currentPlan})

      const handleSubscription = async () => {
        try {
          if (
            currentPlan !== "FREE" &&
            ["EXPLORER", "ADVENTURER"].includes(actionTextInUpperCase)
          ) {
            const response = await changeSubscription(actionTextInUpperCase);

            if (response.changeType === "DOWNGRADE") {
              appToast.success({
                title: response.message,
                description: `Your plan will switch to ${capitaliseString(response.plan, true)} on ${formattedDate(response.effectiveDate as Date)}. You'll keep your current benefits until then.`,
                closeButton: true,
              });
            } else if (response.changeType === "UPGRADE") {
              appToast.info({
                title: response.message,
                description: "Your profile will be updated shortly",
                closeButton: true,
              });
              setEnableUserPoll(true);
            }
          } else if (
            currentPlan === "FREE" &&
            ["EXPLORER", "ADVENTURER"].includes(actionTextInUpperCase)
          ) {
            const response = await manageSubscription(actionTextInUpperCase);
            window.location.href = response.checkoutUrl;
          } else if (
            currentPlan !== "FREE" &&
            actionTextInUpperCase === "FREE"
          ) {
            console.log('triggered')
            const response = await cancelSubscription();
            appToast.success({
              title: response.message,
              description: `Your plan will switch to ${actionText} on ${formattedDate(response.subscriptionEndsAt as Date)}. You'll keep your current benefits until then.`,
              closeButton: true,
            });
          }
        } catch (err: any) {
          setSelectedPack(null);
          appToastError(err);
        } finally {
          setSelectedPack(null);
        }
      };

      const notifyUserPlanChange = async () => {
        appToast.success({
          title: `Upgraded to ${currentPlan}`,
          description:
            "Your plan has been upgraded and your new monthly credit allowance is ready to use.",
          closeButton: true,
        });
        await updateUserById({ isProfileUpdated: false });
      };

      useEffect(() => {
        if (isProfileUpdated && actionTextInUpperCase === "ADVENTURER") {
          notifyUserPlanChange();
        }
      }, []);

      const handleDialog = () => {
        if (actionTextInUpperCase === "ADVENTURER") {
          setSelectedPack({
            title: `Upgrade to ${actionText} Plan`,
            description: `Switch to ${planDetails.credits} monthly credits for ₹${planDetails.amount / 100}/month. Your upgrade takes effect immediately with prorated billing.`,
            action: null,
            actionText: "Confirm Upgrade",
          });
        } else if (currentPlan === "FREE") {
          setSelectedPack({
            title: `Subscribe to ${planDetails.name} Plan`,
            description: `Get ${planDetails.credits} monthly credits for ₹${planDetails.amount / 100}/month to plan smarter AI trips. Cancel anytime.`,
            action: null,
            actionText: "Proceed to Pay",
          });
        } else if (actionTextInUpperCase === "FREE") {
          setSelectedPack({
            title: "Switch to the Free plan?",
            description: `Your subscription will remain active until the end of your current billing cycle. After that, your account will revert to the Free plan.`,
            action: null,
            actionText: "Cancel Subscription",
          });
        } else {
          setSelectedPack({
            title: `Downgrade to ${planDetails.name} Plan`,
            description: `Your plan will switch to ${planDetails.credits} credits for ₹${planDetails.amount / 100}/month at the end of your current billing cycle.`,
            action: null,
            actionText: "Schedule Downgrade",
          });
        }
      };

      return (
        <>
          <button
            className={` ${currentPlan === actionTextInUpperCase && "bg-primary/50 text-primary-foreground font-medium"} inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 w-full rounded-lg mt-auto`}
            disabled={currentPlan === actionTextInUpperCase}
            onClick={handleDialog}
          >
            {currentPlan === actionTextInUpperCase
              ? "Current Plan"
              : "Switch to " + actionText}
          </button>
          <BillingModal
            selectedInfo={selectedPack}
            setSelectedInfo={setSelectedPack}
            handleOnconfirm={handleSubscription}
          />
        </>
      );
    }),
  { ssr: false },
);

export default AvailablePlanAction;
