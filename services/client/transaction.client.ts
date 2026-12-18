import { api } from "@/utils/api";
import { TransactionResponse } from "@/utils/types";

export async function fetchTransaction(page:number, limit:number){
    return api<TransactionResponse>(`/api/credits/transactions?page=${page}&limit=${limit}`, {
        method:'GET'
    })
}

export async function fetchTransactionById(id:string) {
  return api(`/api/credits/transactions/${id}`, {
    method: "GET",
  });
}