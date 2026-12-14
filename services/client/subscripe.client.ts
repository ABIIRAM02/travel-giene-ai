import { api } from "@/utils/api";

interface ManageSubscriptionRes {
    checkoutUrl: string
}

interface ChnageSubscriptionRes {
    plan: string
    message: string
    changeType: string
    effectiveDate?: Date
}

export const manageSubscription = async (selectedPlan: string) => {
  return api<ManageSubscriptionRes>("/api/credits/subscriptions/subscribe", {
    method: "POST",
    body: JSON.stringify(selectedPlan),
  });
};

export const changeSubscription = async (selectedPlan: string) => {
  return api<ChnageSubscriptionRes>("/api/credits/subscriptions/change-plan", {
    method: "PATCH",
    body: JSON.stringify(selectedPlan),
  });
};
