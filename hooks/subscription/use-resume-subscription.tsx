import InfoModal from "@/components/ui/custom/info-modal";
import { appToast } from "@/components/ui/toaster";
import { resumeSubscription } from "@/services/client/subscripe.client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useUserPoll } from "../use-user-poll";
import { appToastError } from "@/lib/errors/toast-error";

export const useResumeSubscription = (setModal: any) => {
  const [enableUserPoll, setEnableUserPoll] = useState(false);

  useUserPoll(enableUserPoll, setEnableUserPoll);

  return useMutation({
    mutationFn: () => resumeSubscription(),

    onSuccess: (response) => {
      setModal({
        open: true,
        title: response.message,
        description:
          "Your subscription resume request was successful. We're syncing your subscription details.",
      });

      setEnableUserPoll(true);
    },

    onError: (err) => {
      appToastError(err);
    },
  });
};
