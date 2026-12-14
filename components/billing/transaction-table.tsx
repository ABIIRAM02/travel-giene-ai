"use client";

import { useState } from "react";
import { useTransactionsFetch } from "@/hooks/use-transactions-fetch";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { TRANSACTIONS_TABLE_LIMIT } from "@/utils/constants";
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  CreditCard,
  Ticket,
  Sparkles,
} from "lucide-react";
import { formattedDate } from "@/utils/helpers";

export const TransactionsTable = () => {
  const descriptionIcon = {
    REGISTRATION: Ticket,
    SUBSCRIPTION: CreditCard,
    PURCHASE: Coins,
    GENERATION: Sparkles,
    REFUND: Sparkles,
  };

  const [page, setPage] = useState(1);

  const { data, isPending, isError } = useTransactionsFetch(
    page,
    TRANSACTIONS_TABLE_LIMIT,
  );

  if (isPending) {
    return <p>Loading transactions...</p>;
  }

  if (isError) {
    return <p>Failed to load transactions.</p>;
  }

  const { transactions, pagination } = data.creditTransactions;

  return (
    <div className=" overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <Table className="w-full min-w-175 text-left text-sm table-fixed">
        <TableHeader className="bg-secondary text-xs">
          <TableRow>
            <TableHead className="w-2/6 px-4 py-3.5 font-semibold text-muted-foreground">
              Description
            </TableHead>
            <TableHead className="w-1/6 px-4 py-3.5 font-semibold text-muted-foreground">
              Date
            </TableHead>
            <TableHead className="w-1/6 px-4 py-3.5 font-semibold text-muted-foreground">
              Type
            </TableHead>
            <TableHead className="w-1/6 px-4 py-3.5 font-semibold text-muted-foreground">
              Amount
            </TableHead>
            <TableHead className="w-1/6 px-4 py-3.5 font-semibold text-muted-foreground">
              Credits
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody className="divide-y divide-border">
          {transactions.length > 0 ? (
            transactions.map((transaction) => (
              <TableRow
                className="transition-colors hover:bg-secondary/40"
                key={transaction.id}
              >
                <TableCell className="px-4 py-4 flex gap-3 items-center font-medium">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                    {(() => {
                      const Icon = descriptionIcon[transaction.type];
                      return <Icon className="h-4 w-4" />;
                    })()}
                  </span>
                  {transaction.description ?? "Credit transaction"}
                </TableCell>

                <TableCell className="px-4 py-4 text-muted-foreground text-[14px]">
                  {formattedDate(transaction.createdAt)}
                </TableCell>

                <TableCell className="px-4 py-4 text-muted-foreground capitalize">
                  {transaction.type.toLocaleLowerCase()}
                </TableCell>

                <TableCell className="px-4 py-4 font-medium tabular-nums">
                  ₹{transaction.amount / 100}
                </TableCell>

                <TableCell className="px-4 py-4 text-muted-foreground  tabular-nums uppercase text-xs">
                  <span
                    className={`inline-flex justify-center items-center gap-1.5 rounded-full w-24 py-0.5 text-[11px] font-semibold  ${transaction.creditChanges > 0 ? "bg-chart-3/10 text-chart-3" : "bg-chart-4/10 text-chart-4"}`}
                  >
                    {transaction.creditChanges} Credits
                  </span>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                No transactions found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Pagination */}
      <div className="flex items-center justify-between p-5 py-3">
        <p className="text-xs tabular-nums text-muted-foreground">
          Page {pagination.page} of {pagination.totalPages}
          {" · "}
          {pagination.total} transactions
        </p>

        <div className="flex gap-5">
          <button
            className="text-muted-foreground hover:text-primary disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed font-medium cursor-pointer transition-colors flex  items-center text-xs"
            disabled={page <= 1}
            onClick={() => setPage((prev) => prev - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>
          <button
            className="text-muted-foreground hover:text-primary disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed font-medium cursor-pointer transition-colors flex  items-center text-xs"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
