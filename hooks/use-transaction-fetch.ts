import { fetchTransactionById } from "@/services/client/transaction.client";
import { useQuery } from "@tanstack/react-query";

export const useTransactionFetch = (sessionId: string) => {
  return useQuery({
    queryKey: ["stripe-success-check", sessionId],
    queryFn: async () => {
      return await fetchTransactionById(sessionId!);
    },
    refetchInterval: (query:any) => {
      return query.state.data?.transaction ? false : 2000;
    },
    enabled: !!sessionId,
    staleTime: Infinity, // Never re-fetch same [page, limit] unless manually invalidated
    refetchOnMount: false, // Do not re-fetch when component mounts if data is cached
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};
