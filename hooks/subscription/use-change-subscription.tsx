import { appToast } from "@/components/ui/toaster";
import { changeSubscription } from "@/services/client/subscripe.client";
import { capitaliseString, formattedDate } from "@/utils/helpers";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useUserPoll } from "../use-user-poll";
import { useState } from "react";
import InfoModal from "@/components/ui/custom/info-modal";
import { appToastError } from "@/lib/errors/toast-error";

export const useChangeSubscription = (setModal:any) => {
  const [enableUserPoll, setEnableUserPoll] = useState<boolean>(false);
  useUserPoll(enableUserPoll, setEnableUserPoll);

  return useMutation({
    mutationFn: (selectedPlan: string) => changeSubscription(selectedPlan),
    onSuccess: (response, actionText: string) => {
      if (response.changeType === "DOWNGRADE") {
        setModal({
          open: true,
          title: response.message,
          description: `Your plan will switch to ${capitaliseString(response.plan, true)} on ${formattedDate(response.effectiveDate as Date)}. You'll keep your current benefits until then.`,
        });
        setEnableUserPoll(true);
      } else if (response.changeType === "UPGRADE") {
        setModal({
          open: true,
          title: response.message,
          description: "Your profile will be updated shortly.",
        });
        setEnableUserPoll(true);
      }
    },
    onError: (err) => {
      appToastError(err)
    }
  });
};
