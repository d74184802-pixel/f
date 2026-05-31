"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import { useGameStore } from "@/src/store/useGameStore";
import {
  getUserBetHistoryApi,
  type ApiBetStatus,
  type ApiBetType,
  type BetHistoryPagination,
} from "@/src/api/bet.api";
import { COLOR_META } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { formatRoundLabel } from "@/src/utils/round";
import { getDisplayColorForNumber } from "@/src/utils/payout";
import type { Bet, ColorChoice, NumberChoice } from "@/src/types/game.types";

function betLabel(color: ColorChoice | null, number: number | null): string {
  const parts = [color ? COLOR_META[color].label : null, number !== null ? `No. ${number}` : null].filter(
    (item): item is string => item !== null,
  );
  return parts.join(" + ");
}

function displayColorForBet(color: ColorChoice | null, number: number | null): ColorChoice | null {
  if (color) {
    return color;
  }
  if (number === null) {
    return null;
  }
  return getDisplayColorForNumber(number as NumberChoice);
}

const TYPE_OPTIONS: { value: "" | ApiBetType; label: string }[] = [
  { value: "", label: "All types" },
  { value: "COLOR", label: "Color" },
  { value: "NUMBER", label: "Number" },
];

const STATUS_OPTIONS: { value: "" | ApiBetStatus; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "WIN", label: "Win" },
  { value: "LOSS", label: "Loss" },
  { value: "PENDING", label: "Pending" },
];

function BetRow({ bet }: { bet: Bet }) {
  const betDisplayColor = displayColorForBet(bet.color, bet.number);
  const betDisplayLabel = betDisplayColor ? COLOR_META[betDisplayColor].label : null;

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] p-2">
      <div className="flex items-center gap-2">
        <span
          className={clsx(
            "grid h-8 w-8 place-items-center rounded-lg text-xs font-black",
            betDisplayColor
              ? `bg-gradient-to-br ${COLOR_META[betDisplayColor].className}`
              : "bg-slate-200 text-slate-950 dark:bg-white/10 dark:text-white",
          )}
        >
          {bet.number !== null ? bet.number : ""}
        </span>
        <div>
          <p className="text-xs font-semibold">{formatRoundLabel({ roundId: bet.roundId })}</p>
          <p className="text-[10px] text-slate-400">
            {betLabel(bet.color, bet.number)}
            {betDisplayLabel ? ` · ${betDisplayLabel}` : ""}
            {" · "}
            {new Date(bet.placedAt).toLocaleString()}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-black">{formatCurrency(bet.amount)}</p>
        <p
          className={clsx(
            "text-[10px] capitalize",
            bet.status === "won" ? "text-emerald-300" : bet.status === "lost" ? "text-red-300" : "text-slate-400",
          )}
        >
          {bet.status}
          {bet.payout ? ` · ${formatCurrency(bet.payout)}` : ""}
        </p>
      </div>
    </div>
  );
}

export default function HistoryPage() {
  const results = useGameStore((state) => state.results);
  const hydrateResults = useGameStore((state) => state.hydrateResults);
  const loadMoreResults = useGameStore((state) => state.loadMoreResults);
  const hasMoreResults = useGameStore((state) => state.hasMoreResults);
  const isLoadingResults = useGameStore((state) => state.isLoadingResults);
  const isLoadingMoreResults = useGameStore((state) => state.isLoadingMoreResults);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const [bets, setBets] = useState<Bet[]>([]);
  const [pagination, setPagination] = useState<BetHistoryPagination | null>(null);
  const [page, setPage] = useState(1);
  const [type, setType] = useState<"" | ApiBetType>("");
  const [status, setStatus] = useState<"" | ApiBetStatus>("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getUserBetHistoryApi({
        page,
        limit: 20,
        sortBy: "createdAt",
        order: "desc",
        ...(type ? { type } : {}),
        ...(status ? { status } : {}),
      });
      setBets(response.bets);
      setPagination(response.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bet history");
      setBets([]);
      setPagination(null);
    } finally {
      setIsLoading(false);
    }
  }, [page, status, type]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    void hydrateResults().catch(() => undefined);
  }, [hydrateResults]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting) {
          void loadMoreResults().catch(() => undefined);
        }
      },
      { rootMargin: "120px" },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [loadMoreResults, results.length, hasMoreResults]);

  return (
    <AppShell>
      <div className="space-y-3">
        <div>
          <h1 className="text-2xl font-black">History</h1>
          <p className="mt-1 text-xs text-slate-400">Review bets, outcomes, and recent color results.</p>
        </div>

        <section className="flex flex-col gap-3">
          <div className="glass-card rounded-xl p-3">
            <h2 className="mb-3 text-base font-bold">Bet History</h2>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <label className="block text-xs text-slate-400">
                Type
                <select
                  value={type}
                  onChange={(e) => {
                    setPage(1);
                    setType(e.target.value as "" | ApiBetType);
                  }}
                  className="mt-1 min-h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm font-semibold text-white outline-none"
                >
                  {TYPE_OPTIONS.map((option) => (
                    <option key={option.label} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs text-slate-400">
                Status
                <select
                  value={status}
                  onChange={(e) => {
                    setPage(1);
                    setStatus(e.target.value as "" | ApiBetStatus);
                  }}
                  className="mt-1 min-h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm font-semibold text-white outline-none"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.label} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader />
              </div>
            ) : null}

            {error ? <p className="text-xs text-red-300">{error}</p> : null}

            {!isLoading && !error ? (
              <div className="space-y-2">
                {bets.length === 0 ? (
                  <p className="text-xs text-slate-400">No bets match your filters.</p>
                ) : (
                  bets.map((bet) => <BetRow key={bet.id} bet={bet} />)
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
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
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
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            ) : null}
          </div>

          <div className="glass-card rounded-xl p-3">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-base font-bold">Round Results</h2>
              <p className="text-[10px] text-slate-400">Showing up to 100 rounds</p>
            </div>

            {isLoadingResults && results.length === 0 ? (
              <div className="flex justify-center py-6">
                <Loader />
              </div>
            ) : null}

            <div className="flex flex-col gap-2">
              {results.length === 0 && !isLoadingResults ? (
                <p className="text-xs text-slate-400">Results start streaming after completed rounds.</p>
              ) : null}
              {results.map((result) => {
                const displayColor = result.color;

                return (
                  <div key={`${result.roundNumber ?? result.roundId}`} className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold">
                        {formatRoundLabel({ roundId: result.roundId })}
                      </p>
                      <span
                        className={`rounded-full bg-gradient-to-r px-3 py-1 text-sm font-black ${COLOR_META[displayColor].className}`}
                      >
                        {result.number}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">
                      <span className="font-semibold">{COLOR_META[displayColor].label}</span> ·{" "}
                      {new Date(result.settledAt).toLocaleString()}
                    </p>
                  </div>
                );
              })}
            </div>

            {hasMoreResults ? (
              <div ref={loadMoreRef} className="flex justify-center py-4">
                {isLoadingMoreResults ? <Loader /> : <p className="text-[10px] text-slate-500">Scroll for more</p>}
              </div>
            ) : results.length > 0 ? (
              <p className="pt-2 text-center text-[10px] text-slate-500">
                {results.length >= 100 ? "Showing latest 100 rounds" : "All recent rounds loaded"}
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
