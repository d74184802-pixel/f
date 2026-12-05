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
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div>
          <h2 className="text-sm font-black text-slate-900">Payment History</h2>
          <p className="text-[11px] text-slate-400">{records.length} recharge request{records.length === 1 ? "" : "s"}</p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-50 text-sky-500">
          <ReceiptIndianRupee size={18} />
        </span>
      </div>

      <div className="p-3">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
        ) : records.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
            <Clock3 className="mx-auto text-slate-300" size={24} />
            <p className="mt-2 text-sm font-bold text-slate-700">No payment requests yet</p>
            <p className="mt-1 text-xs text-slate-400">Your submitted recharges will show up here.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {records.map((record) => (
              <div
                key={record.id}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 transition hover:border-sky-100 hover:bg-sky-50/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-base font-black text-slate-900">{formatCurrency(record.amount)}</p>
                    <p className="mt-0.5 truncate text-xs font-medium text-slate-500">{record.agentName}</p>
                  </div>
                  <AddMoneyStatusBadge status={record.status} />
                </div>
                <div className="mt-2.5 space-y-1 border-t border-slate-200/80 pt-2 text-[11px] text-slate-500">
                  <p className="break-all font-medium">
                    UTR: <span className="font-bold text-slate-700">{record.transactionId}</span>
                  </p>
                  <p>{new Date(record.createdAt).toLocaleString()}</p>
                  {record.screenshotUrl && <a href={record.screenshotUrl} target="_blank" rel="noreferrer" className="underline">View payment proof</a>}
                  {record.remarks ? <p className="font-medium text-red-500">Remarks: {record.remarks}</p> : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
