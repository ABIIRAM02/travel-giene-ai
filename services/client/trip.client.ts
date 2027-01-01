import { api } from "@/utils/api";
import { recentTripsResponse, tripResponse, tripsResponse } from "@/utils/types";
import { TripInput, TripUpdateInput } from "@/validators/trip.schema";

export async function generateTrip(data: TripInput) {
  return api<tripResponse>("/api/trips", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function fetchTrips() {
  return api<tripsResponse>("/api/trips", {
    method: "GET",
  });
}

export async function fetchTripById(id: string) {
  return api<tripResponse>(`/api/trips/${id}`, {
    method: "GET",
  });
}

export async function deleteTripById(id: string) {
  return api<tripResponse>(`/api/trips/${id}`, {
    method: "DELETE",
  });
}

export async function updateTripById(id: string, data: TripUpdateInput) {
  return api<tripResponse>(`/api/trips/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function fetchRecentTrips() {
  return api<recentTripsResponse>("/api/trips/recent", {
    method: "GET",
  });
}
