"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { ArrowDownLeft, ArrowUpRight, History, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { getAddMoneyHistoryApi } from "@/src/api/addMoney.api";
import { getWithdrawalHistoryApi, getWalletTransactionsApi } from "@/src/api/wallet.api";
import { Loader } from "@/src/components/common/Loader";
import { Skeleton } from "@/src/components/common/Skeleton";
import { WalletRequestStatusBadge } from "@/src/components/wallet/WalletRequestStatusBadge";
import {
  mapAddMoneyHistoryRecord,
  mapWalletTransactionToHistoryEntry,
  mapWithdrawalHistoryRecord,
  mergeWalletHistoryEntries,
} from "@/src/lib/wallet/mapWalletHistory";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type { WalletHistoryEntry, WalletHistoryKind } from "@/src/types/walletHistory.types";
import { formatCurrency } from "@/src/utils/formatCurrency";

type HistoryFilter = "all" | WalletHistoryKind;

const FILTERS: Array<{ id: HistoryFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "add", label: "Add Money" },
  { id: "withdrawal", label: "Withdrawal" },
];

function kindLabel(kind: WalletHistoryKind): string {
  return kind === "add" ? "Add Money" : "Withdrawal";
}

const kindIconProps = { size: 13, strokeWidth: 2.25, "aria-hidden": true as const };

function HistoryKindIcon({ kind }: { kind: WalletHistoryKind }) {
  return kind === "add" ? (
    <ArrowDownLeft {...kindIconProps} />
  ) : (
    <ArrowUpRight {...kindIconProps} />
  );
}

function formatShortDate(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function HistoryRow({ entry }: { entry: WalletHistoryEntry }) {
  return (
    <li className="px-1 py-2.5">
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300">
          <HistoryKindIcon kind={entry.kind} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-950 dark:text-white">{kindLabel(entry.kind)}</p>
              <p className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
                {formatShortDate(entry.createdAt)}
                {entry.subtitle ? ` · ${entry.subtitle}` : ""}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-xs font-bold text-slate-950 dark:text-white">{formatCurrency(entry.amount)}</p>
              <div className="mt-1 flex justify-end">
                <WalletRequestStatusBadge status={entry.status} />
              </div>
            </div>
          </div>

          {entry.reference ? (
            <p className="mt-1 truncate text-[10px] text-slate-400 dark:text-slate-500">
              {entry.referenceLabel}: {entry.reference}
            </p>
          ) : null}

          {entry.note ? (
            <p className="mt-1 line-clamp-2 text-[10px] text-red-600 dark:text-red-300">
              {entry.status === "REJECTED" ? "Rejected: " : "Note: "}
              {entry.note}
            </p>
          ) : null}
        </div>
      </div>
    </li>
  );
}

export function WalletHistoryPanel() {
  const [entries, setEntries] = useState<WalletHistoryEntry[]>([]);
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadHistory = useCallback(async () => {
    const [addResult, withdrawResult, transactionResult] = await Promise.allSettled([
      getAddMoneyHistoryApi(),
      getWithdrawalHistoryApi(),
      getWalletTransactionsApi({}),
    ]);

    const nextEntries: WalletHistoryEntry[] = [];

    if (addResult.status === "fulfilled") {
      nextEntries.push(...addResult.value.map(mapAddMoneyHistoryRecord));
    }

    if (withdrawResult.status === "fulfilled") {
      nextEntries.push(...withdrawResult.value.map(mapWithdrawalHistoryRecord));
    } else if (transactionResult.status === "fulfilled") {
      nextEntries.push(
        ...transactionResult.value.transactions
          .map(mapWalletTransactionToHistoryEntry)
          .filter((entry): entry is WalletHistoryEntry => entry !== null && entry.kind === "withdrawal"),
      );
    }

    if (addResult.status === "rejected" && transactionResult.status === "fulfilled") {
      nextEntries.push(
        ...transactionResult.value.transactions
          .map(mapWalletTransactionToHistoryEntry)
          .filter((entry): entry is WalletHistoryEntry => entry !== null && entry.kind === "add"),
      );
    }

    setEntries(mergeWalletHistoryEntries(nextEntries));
  }, []);

  useEffect(() => {
    void (async () => {
      setIsLoading(true);
      try {
        await loadHistory();
      } catch (error) {
        toast.error(getSafeApiErrorMessage(error));
      } finally {
        setIsLoading(false);
      }
    })();
  }, [loadHistory]);

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await loadHistory();
      toast.success("History refreshed");
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
  }

  const filteredEntries = useMemo(
    () => (filter === "all" ? entries : entries.filter((entry) => entry.kind === filter)),
    [entries, filter],
  );

  return (
    <section className="glass-card rounded-2xl p-3.5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
            <History size={16} aria-hidden />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-950 dark:text-white">History</h2>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Add money and withdrawal requests with live status
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={isLoading || isRefreshing}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
        >
          <RefreshCw size={12} className={clsx(isRefreshing && "animate-spin")} aria-hidden />
          Refresh
        </button>
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={clsx(
              "rounded-full px-2.5 py-1 text-[11px] font-semibold transition",
              filter === item.id
                ? "bg-emerald-500 text-white"
                : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-1 border-t border-slate-200 pt-1 dark:border-white/10">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <div className="flex justify-center py-3">
            <Loader />
          </div>
        </div>
      ) : filteredEntries.length === 0 ? (
        <p className="border-t border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
          {filter === "all"
            ? "No add money or withdrawal requests yet."
            : `No ${filter === "add" ? "add money" : "withdrawal"} requests yet.`}
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 border-t border-slate-200 dark:divide-white/10 dark:border-white/10">
          {filteredEntries.map((entry) => (
            <HistoryRow key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </section>
  );
}
