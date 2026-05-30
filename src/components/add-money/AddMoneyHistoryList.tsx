"use client";

import { Clock3, ReceiptIndianRupee } from "lucide-react";
import { AddMoneyStatusBadge } from "@/src/components/add-money/AddMoneyStatusBadge";
import { Skeleton } from "@/src/components/common/Skeleton";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { AddMoneyHistoryRecord } from "@/src/types/add-money.types";

interface AddMoneyHistoryListProps {
  records: AddMoneyHistoryRecord[];
  isLoading?: boolean;
}

export function AddMoneyHistoryList({ records, isLoading = false }: AddMoneyHistoryListProps) {
  return (
    <section className="glass-card rounded-xl p-3">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-black">Payment History</h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{records.length} add-money records</p>
        </div>
        <ReceiptIndianRupee size={18} className="text-emerald-500 dark:text-emerald-300" />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 p-5 text-center dark:border-white/10">
          <Clock3 className="mx-auto text-slate-400" size={22} />
          <p className="mt-2 text-sm font-semibold">No payment requests yet.</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Submitted requests will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {records.map((record) => (
            <div key={record.id} className="rounded-lg border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-black">{formatCurrency(record.amount)}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{record.agentName}</p>
                </div>
                <AddMoneyStatusBadge status={record.status} />
              </div>
              <div className="mt-2 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                <p className="break-all">UTR: {record.transactionId}</p>
                <p>{new Date(record.createdAt).toLocaleString()}</p>
                {record.remarks ? <p className="text-red-500 dark:text-red-300">Remarks: {record.remarks}</p> : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
