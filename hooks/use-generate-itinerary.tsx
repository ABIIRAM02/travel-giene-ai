"use client";

import { appToast } from "@/components/ui/toaster";
import { generateItineraryById } from "@/services/client/itinerary.client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

// Keep outside the hook so all components & renders share the same Map
const controllers = new Map<string, AbortController>();

export function abortGenerateItinerary(tripId: string) {
  controllers.get(tripId)?.abort();
  controllers.delete(tripId);
}

export function useGenerateItinerary() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tripId: string) => {
      // Cancel any previous generation for this tripId
      controllers.get(tripId)?.abort();

      const controller = new AbortController();
      controllers.set(tripId, controller);

      try {
        return await generateItineraryById(tripId, controller.signal);
      } finally {
        if (controllers.get(tripId) === controller) {
          controllers.delete(tripId);
        }
      }
    },
    onMutate: async (tripId) => {
      const queryKey = ["trip", tripId];
      await queryClient.cancelQueries({ queryKey });

      queryClient.setQueryData(queryKey, {
        trip: { itineraryStatus: "PENDING" },
      });
    },
    onError: (err, tripId) => {
      // Ignore intentional aborts so deleted/cancelled trips don't refetch
      if (err instanceof Error && err.name === "AbortError") {
        appToast.info({
          title: "Itinerary generation cancelled",
          closeButton: true,
        });
        return;
      }

      queryClient.invalidateQueries({ queryKey: ["trip", tripId] });
    },
    meta: {
      isGenerate: true,
    },
  });
}
