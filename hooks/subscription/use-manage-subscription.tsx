import { appToastError } from "@/lib/errors/toast-error";
import {
  manageSubscription,
  resumeSubscription,
} from "@/services/client/subscripe.client";
import { useMutation } from "@tanstack/react-query";

export const useManageSubscription = () => {
  return useMutation({
    mutationFn: (selectedPlan: string) => manageSubscription(selectedPlan),
    onSuccess: (response) => {
      window.location.href = response.checkoutUrl;
    },
    onError: (err) => {
      appToastError(err);
    },
  });
};
