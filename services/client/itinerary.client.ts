import { api } from "@/utils/api";

export async function generateItineraryById(id:string,   signal?: AbortSignal) {
  return api(`/api/trips/${id}/generate`, {
    method: "POST",
    signal
  });
}