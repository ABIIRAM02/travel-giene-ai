import { fetchTransaction } from "@/services/client/transaction.client";
import { TRANSACTIONS_TABLE_LIMIT } from "@/utils/constants";
import { useQuery } from "@tanstack/react-query";

export const useTransactionsFetch = (
  page: number,
  limit = TRANSACTIONS_TABLE_LIMIT,
) => {
  return useQuery({
    queryKey: ["credit-transactions", page, limit],
    queryFn: () => fetchTransaction(page, limit),
    placeholderData: (previousData) => previousData,
    staleTime: Infinity, // Never re-fetch same [page, limit] unless manually invalidated
    refetchOnMount: false, // Do not re-fetch when component mounts if data is cached
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false,
  });
};
