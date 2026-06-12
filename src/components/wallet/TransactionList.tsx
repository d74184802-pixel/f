"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import clsx from "clsx";
import { Loader } from "@/src/components/common/Loader";
import { formatSignedCurrency } from "@/src/utils/formatCurrency";
import type { WalletTransaction } from "@/src/types/wallet.types";

interface TransactionListProps {
  transactions: WalletTransaction[];
  isLoading?: boolean;
  title?: string;
  emptyMessage?: string;
}

function iconFor(type: WalletTransaction["type"]) {
  return type === "deposit" ? ArrowDownLeft : ArrowUpRight;
}

export function TransactionList({
  transactions,
  isLoading = false,
  title = "Transactions",
  emptyMessage = "No transactions yet.",
}: TransactionListProps) {
  return (
    <div className="glass-card rounded-lg p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">{title}</h2>
        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
          {transactions.length} records
        </span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader />
        </div>
      ) : transactions.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">{emptyMessage}</p>
      ) : (
        <div className="space-y-2">
          {transactions.map((transaction) => {
            const Icon = iconFor(transaction.type);
            const isPositive = transaction.amount > 0;

            return (
              <div
                key={transaction.id}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div
                  className={clsx(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                    isPositive
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300"
                      : "bg-red-100 text-red-700 dark:bg-red-400/15 dark:text-red-300",
                  )}
                >
                  <Icon size={14} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-950 dark:text-white">
                    {transaction.title}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {transaction.reference} · {new Date(transaction.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="text-right">
                  <p
                    className={clsx(
                      "text-xs font-black",
                      isPositive
                        ? "text-emerald-700 dark:text-emerald-300"
                        : "text-red-700 dark:text-red-300",
                    )}
                  >
                    {formatSignedCurrency(transaction.amount)}
                  </p>
                  <p className="text-[10px] capitalize text-slate-500 dark:text-slate-400">
                    {transaction.status}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
