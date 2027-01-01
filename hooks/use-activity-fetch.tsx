import { fetchRecentActivity } from "@/services/client/activity.client";
import { useQuery } from "@tanstack/react-query";

export const useRecentActivityFetch = (page: number) => {
  return useQuery({
    queryKey: ["recent-activity", page],
    queryFn: () => fetchRecentActivity(page),
    placeholderData: (previousData) => previousData,
    refetchOnMount: false, // Do not re-fetch when component mounts if data is cached
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false,
  });
};
