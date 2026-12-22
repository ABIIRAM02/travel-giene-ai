import { useAppSelector } from "@/redux/hooks";
import { fetchTrips } from "@/services/client/trip.client";
import { tripsResponse } from "@/utils/types";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

export const useTripsFetch = (): UseQueryResult<tripsResponse, Error> => {
  const itineraryId = useAppSelector(
    (state) => state.itinerary.generateItineraryForId,
  );

  return useQuery({
    queryKey: ["trips" , itineraryId],
    queryFn: fetchTrips,
    staleTime: Infinity,
    refetchOnWindowFocus: false, // disable auto-refetch on focus
    refetchOnReconnect: false, // disable auto-refetch on reconnect
    refetchInterval: false, // no polling
  });
};
