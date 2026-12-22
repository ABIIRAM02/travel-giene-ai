import { useEffect } from "react";
import { appToast } from "@/components/ui/toaster";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setUser } from "@/redux/slices/auth.slice";
import { getCurrentUser } from "@/services/client/auth.client";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export const useUserPoll = (
  enabled: boolean,
  setEnableUserPoll: (enabled: boolean) => void,
) => {
  const currentUser = useAppSelector((state) => state.auth.user);

  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["user-poll"],
    queryFn: () => getCurrentUser(),
    enabled,

    refetchInterval: enabled ? 2000 : false,

    refetchIntervalInBackground: true,

    staleTime: 0,

    meta: { isPolling: true },
  });

  useEffect(() => {
    if (!enabled || !query.data?.user || !currentUser) return;

    const user = query.data.user;

    const isSubscriptionUpdated =
      user.subscription?.status !== currentUser.subscription?.status ||
      user.subscription?.cancelAtPeriodEnd !==
        currentUser.subscription?.cancelAtPeriodEnd;

    const isPlanUpdated = user.plan !== currentUser.plan;

    if (isSubscriptionUpdated || isPlanUpdated) {
      // Update Redux with the latest database data
      dispatch(setUser(user));

      setEnableUserPoll(false);

      queryClient.invalidateQueries({
        queryKey: ["credit-transactions"],
      });
    }
  }, [
    enabled,
    query.data,
    currentUser,
    dispatch,
    setEnableUserPoll,
    queryClient,
  ]);

  return query;
};
