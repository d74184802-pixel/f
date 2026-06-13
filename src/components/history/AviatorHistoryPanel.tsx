"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import {
  getAviatorHistoryApi,
  getAviatorUnavailableUserMessage,
  isAviatorApiUnavailable,
  type AviatorHistoryPagination,
  type AviatorHistoryStatusFilter,
} from "@/src/api/aviator.api";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { formatMultiplier } from "@/src/utils/aviatorMath";
import { crashHistoryPillTone } from "@/src/utils/aviatorGraph";
import type { AviatorBet } from "@/src/types/aviator.types";

const STATUS_OPTIONS: { value: AviatorHistoryStatusFilter; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "WIN", label: "Won (cashed out)" },
  { value: "LOSS", label: "Lost" },
  { value: "PENDING", label: "Pending / active" },
];

const toneClasses = {
  low: "bg-sky-500/25 text-sky-200 border-sky-400/30",
  mid: "bg-violet-500/30 text-violet-100 border-violet-400/35",
  high: "bg-fuchsia-500/25 text-fuchsia-100 border-fuchsia-400/35",
} as const;

function displayStatus(status: AviatorBet["status"]): string {
  if (status === "cashed_out") return "won";
  if (status === "lost") return "lost";
  if (status === "active") return "active";
  if (status === "cancelled") return "cancelled";
  return "pending";
}

function AviatorBetRow({ bet }: { bet: AviatorBet }) {
  const label = displayStatus(bet.status);

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 dark:border-red-500/15 dark:bg-red-500/[0.06]">
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-red-500 to-red-700 text-xs font-black text-white">
          P{bet.slot}
        </span>
        <div>
          <p className="text-xs font-semibold text-slate-950 dark:text-white">{bet.roundId}</p>
          <p className="text-[10px] text-slate-400">
            Stake {formatCurrency(bet.amount)}
            {bet.autoCashOut ? ` · Auto ${formatMultiplier(bet.autoCashOut)}` : ""}
            {" · "}
            {new Date(bet.placedAt).toLocaleString()}
          </p>
        </div>
      </div>
      <div className="text-right">
        {bet.status === "cashed_out" && bet.cashOutMultiplier ? (
          <>
            <p className="text-sm font-black text-emerald-700 dark:text-emerald-300">{formatCurrency(bet.payout ?? 0)}</p>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-300/80">@ {formatMultiplier(bet.cashOutMultiplier)}</p>
          </>
        ) : (
          <p className="text-sm font-black text-slate-950 dark:text-white">{formatCurrency(bet.amount)}</p>
        )}
        <p
          className={clsx(
            "text-[10px] capitalize",
            label === "won"
              ? "text-emerald-700 dark:text-emerald-300"
              : label === "lost"
                ? "text-red-700 dark:text-red-300"
                : "text-slate-500 dark:text-slate-400",
          )}
        >
          {label}
        </p>
      </div>
    </div>
  );
}

export function AviatorHistoryPanel() {
  const [bets, setBets] = useState<AviatorBet[]>([]);
  const [crashes, setCrashes] = useState<Awaited<ReturnType<typeof getAviatorHistoryApi>>["crashes"]>([]);
  const [pagination, setPagination] = useState<AviatorHistoryPagination | null>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<AviatorHistoryStatusFilter>("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [unavailableMessage, setUnavailableMessage] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setUnavailable(false);
    setUnavailableMessage(null);

    try {
      const response = await getAviatorHistoryApi({
        page,
        limit: 20,
        ...(status ? { status } : {}),
      });
      setBets(response.bets);
      setCrashes(response.crashes);
      setPagination(response.pagination);
    } catch (err) {
      if (isAviatorApiUnavailable(err)) {
        setUnavailable(true);
        setUnavailableMessage(getAviatorUnavailableUserMessage(err));
        setBets([]);
        setCrashes([]);
        setPagination(null);
        return;
      }
      setError(err instanceof Error ? err.message : "Failed to load Aviator history");
      setBets([]);
      setCrashes([]);
      setPagination(null);
    } finally {
      setIsLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  return (
    <div className="flex flex-col gap-3">
      <div className="glass-card rounded-xl p-3">
        <h2 className="mb-1 text-base font-bold text-slate-950 dark:text-white">Aviator bets</h2>
        <p className="mb-3 text-[10px] text-slate-400">Crash game only — separate from color bets.</p>

        <label className="mb-3 block text-xs text-slate-400">
          Status
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value as AviatorHistoryStatusFilter);
            }}
            className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-950 outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {unavailable ? (
          <p className="rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs text-violet-800 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-200">
            {unavailableMessage ?? "Aviator history is not available right now."}
          </p>
        ) : null}

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader />
          </div>
        ) : null}

        {error ? <p className="text-xs text-red-600 dark:text-red-300">{error}</p> : null}

        {!isLoading && !error && !unavailable ? (
          <div className="space-y-2">
            {bets.length === 0 ? (
              <p className="text-xs text-slate-400">No Aviator bets yet.</p>
            ) : (
              bets.map((bet) => <AviatorBetRow key={bet.id} bet={bet} />)
            )}
          </div>
        ) : null}

        {pagination && pagination.totalPages > 1 ? (
          <div className="mt-3 flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((c) => Math.max(1, c - 1))}
            >
              Previous
            </Button>
            <p className="text-xs text-slate-400">
              Page {pagination.page} of {pagination.totalPages}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page >= pagination.totalPages || isLoading}
              onClick={() => setPage((c) => c + 1)}
            >
              Next
            </Button>
          </div>
        ) : null}
      </div>

      <div className="glass-card rounded-xl p-3">
        <h2 className="mb-2 text-base font-bold">Recent crash points</h2>
        {crashes.length === 0 ? (
          <p className="text-xs text-slate-400">No completed Aviator rounds yet.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {crashes.map((item) => {
              const tone = crashHistoryPillTone(item.crashPoint);
              return (
                <span
                  key={`${item.roundId}-${item.settledAt}`}
                  title={`${item.roundId} · ${new Date(item.settledAt).toLocaleString()}`}
                  className={clsx(
                    "rounded-md border px-2 py-0.5 text-[11px] font-bold tabular-nums",
                    toneClasses[tone],
                  )}
                >
                  {formatMultiplier(item.crashPoint)}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
