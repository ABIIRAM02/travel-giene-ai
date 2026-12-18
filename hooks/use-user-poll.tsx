import { useEffect } from "react";
import { appToast } from "@/components/ui/toaster";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setUser } from "@/redux/slices/auth.slice";
import { getCurrentUser } from "@/services/client/auth.client";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export const useUserPoll = (enabled: boolean, setEnableUserPoll: any) => {
  const currentPlan = useAppSelector((state) => state.auth.user?.plan);
  const dispatch = useAppDispatch();
  const queryCLient = useQueryClient();

  const query = useQuery({
    queryKey: ["user-poll"],
    queryFn: () => getCurrentUser(),
    enabled,
    refetchInterval: (query) => {
      if (!enabled) return false;

      const fetchedPlan = query.state.data?.user?.plan;
      if (fetchedPlan && fetchedPlan !== currentPlan) {
        return false; // Stop polling once plan updates
      }

      return 2000;
    },
  });

  useEffect(() => {
    if (!enabled) return;

    const user = query.data?.user;
    if (user && user.plan !== currentPlan) {
      appToast.success({
        title: `Upgraded to ${user.plan}`,
        description:
          "Your plan has been upgraded and your new monthly credit allowance is ready to use.",
        closeButton: true,
      });
      dispatch(setUser(user));
      setEnableUserPoll(false);
      queryCLient.invalidateQueries({ queryKey: ["credit-transactions"] });
    }
  }, [enabled, query.data, currentPlan, dispatch, setEnableUserPoll]);

  return query;
};
