import InfoModal from "@/components/ui/custom/info-modal";
import { cancelSubscription } from "@/services/client/subscripe.client";
import { formattedDate } from "@/utils/helpers";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useUserPoll } from "../use-user-poll";
import { appToastError } from "@/lib/errors/toast-error";

export const useCancelSubscription = (setModal: any) => {
  const [enableUserPoll, setEnableUserPoll] = useState<boolean>(false);
  useUserPoll(enableUserPoll, setEnableUserPoll);

  return useMutation({
    mutationFn: () => cancelSubscription(),
    onSuccess: async (response, actionText: string) => {
      setModal({
        open: true,
        title: response.message,
        description: `Your plan will switch to ${actionText} on ${formattedDate(
          response.subscriptionEndsAt as Date,
        )}. You'll keep your current benefits until then.`,
      });
      setEnableUserPoll(true);
    },
    onError: (err) => {
      appToastError(err);
    },
  });
};
