"use client";

import { useAppSelector } from "@/redux/hooks";
import { useEffect, useRef, useState } from "react";
import BillingModal from "./billing-modal";
import { SUBSCRIPTION_PLANS } from "@/utils/constants";
import { appToast } from "../ui/toaster";
import { appToastError } from "@/lib/errors/toast-error";
import dynamic from "next/dynamic";
import { updateUserById } from "@/services/client/auth.client";
import { profileSelect } from "@/utils/types";
import { cn } from "@/lib/utils";
import { useResumeSubscription } from "@/hooks/subscription/use-resume-subscription";
import { useCancelSubscription } from "@/hooks/subscription/use-cancel-subscription";
import { useManageSubscription } from "@/hooks/subscription/use-manage-subscription";
import { useChangeSubscription } from "@/hooks/subscription/use-change-subscription";
import InfoModal from "../ui/custom/info-modal";
import { useQueryClient } from "@tanstack/react-query";

const AvailablePlanAction = dynamic<{ actionText: string }>(
  () =>
    Promise.resolve(function AvailablePlanAction({
      actionText,
    }: {
      actionText: string;
    }) {
      const user = useAppSelector((state) => state.auth.user) as profileSelect;

      const {
        plan,
        isProfileUpdated,
      } = user || {
        plan: "",
        isProfileUpdated: "",
      };
      const status = user?.subscription?.status ?? "";
      const query = useQueryClient();

      const currentPlan = plan;

      const actionTextInUpperCase = actionText.toLocaleUpperCase();

      const isCurrentPlanScheduled =
        status.toLocaleLowerCase().includes("scheduled") &&
        currentPlan === actionTextInUpperCase;

      const planDetails =
        SUBSCRIPTION_PLANS[
          actionTextInUpperCase as keyof typeof SUBSCRIPTION_PLANS
        ];

      const [selectedPack, setSelectedPack] = useState<{
        title: string;
        description: string;
        action: string | null;
        actionText: string;
      } | null>(null);

      const [modal, setModal] = useState<{
        open: boolean;
        title: string;
        description: string;
      }>({
        open: false,
        title: "",
        description: "",
      });

      const { mutate: handleResume } = useResumeSubscription(setModal);
      const { mutate: handleCancel } = useCancelSubscription(setModal);
      const { mutate: handleMange } = useManageSubscription();
      const { mutate: handleChange } = useChangeSubscription(setModal);

      const handleSubscription = async () => {
        try {
          if (isCurrentPlanScheduled) {
            handleResume();
          } else if (
            currentPlan !== "FREE" &&
            ["EXPLORER", "ADVENTURER"].includes(actionTextInUpperCase)
          ) {
            handleChange(actionTextInUpperCase);
          } else if (
            currentPlan === "FREE" &&
            ["EXPLORER", "ADVENTURER"].includes(actionTextInUpperCase)
          ) {
            handleMange(actionTextInUpperCase);
          } else if (
            currentPlan !== "FREE" &&
            actionTextInUpperCase === "FREE"
          ) {
            handleCancel(actionText);
          }
        } catch (err: any) {
          console.log('triggered', err)
          setSelectedPack(null);
          appToastError(err);
        } finally {
          setSelectedPack(null);
        }
      };

      const notifyUserPlanChange = async () => {
        setModal({
          open: true,
          title: `Upgraded to ${actionText}`,
          description:
            "Your plan has been upgraded and your new monthly credit allowance is ready to use.",
        });
        await updateUserById({ isProfileUpdated: false });
        query.invalidateQueries({ queryKey: ["me"] });
      };

      const handleDialog = () => {
        if (isCurrentPlanScheduled) {
          setSelectedPack({
            title: `Resume Subscription`,
            description: `Your ${planDetails.name} subscription is scheduled for cancellation. Resume your subscription to make changes to your plan.`,
            action: null,
            actionText: "Resume",
          });
        } else if (actionTextInUpperCase === "ADVENTURER") {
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

      useEffect(() => {
        if (isProfileUpdated && actionTextInUpperCase === "ADVENTURER") {
          notifyUserPlanChange();
        }
      }, []);

      return (
        <>
          <button
            className={cn(
              // 1. Base classes shared across states
              "h-9 px-4 py-2 w-full rounded-lg mt-auto inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium cursor-pointer transition-colors [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 disabled:pointer-events-none disabled:opacity-50  disabled:cursor-not-allowed",

              // 2. Conditional branch
              isCurrentPlanScheduled
                ? "hover:text-primary hover:border-primary text-accent-foreground border-2 border-accent-foreground"
                : [
                    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
                    currentPlan === actionTextInUpperCase
                      ? "bg-primary/50 text-primary-foreground font-medium"
                      : "",
                  ],
            )}
            disabled={
              (status.toLocaleLowerCase().includes("scheduled") &&
                currentPlan !== actionTextInUpperCase) ||
              (currentPlan === actionTextInUpperCase &&
                !status.toLocaleLowerCase().includes("scheduled"))
            }
            onClick={handleDialog}
          >
            {isCurrentPlanScheduled
              ? `Resume ${actionText} Plan`
              : currentPlan === actionTextInUpperCase
                ? "Current Plan"
                : "Switch to " + actionText}
          </button>
          <BillingModal
            selectedInfo={selectedPack}
            setSelectedInfo={setSelectedPack}
            handleOnconfirm={handleSubscription}
          />
          <InfoModal
            open={modal.open}
            onOpenChange={(open) => setModal((prev) => ({ ...prev, open }))}
            title={modal.title}
            description={modal.description}
          />
        </>
      );
    }),
  { ssr: false },
);

export default AvailablePlanAction;
