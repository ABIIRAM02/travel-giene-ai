import { fetchRecentTrips } from "@/services/client/trip.client";
import { recentTripsResponse } from "@/utils/types";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

export const useRecentTripsFetch = (): UseQueryResult<recentTripsResponse, Error> => {
  return useQuery({
    queryKey: ["recent-trips"],
    queryFn: fetchRecentTrips,
    staleTime: Infinity,
    refetchOnWindowFocus: false, // disable auto-refetch on focus
    refetchOnReconnect: false, // disable auto-refetch on reconnect
    refetchInterval: false, // no polling
  });
};
