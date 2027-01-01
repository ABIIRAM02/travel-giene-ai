import { api } from "@/utils/api";

export async function fetchRecentActivity(page: number) {
  return api(`/api/activity?page=${page}`, {
    method: "GET",
  });
}
