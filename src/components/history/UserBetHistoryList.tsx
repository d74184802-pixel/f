"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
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
  if (color) return color;
  if (number === null) return null;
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

function ColorBetRow({ bet, compact }: { bet: Bet; compact?: boolean }) {
  const betDisplayColor = displayColorForBet(bet.color, bet.number);
  const betDisplayLabel = betDisplayColor ? COLOR_META[betDisplayColor].label : null;

  if (compact) {
    return (
      <tr className="border-b border-slate-100 text-slate-800 dark:border-white/[0.06] dark:text-slate-200">
        <td className="px-3 py-2.5 font-medium tabular-nums">{formatRoundLabel({ roundId: bet.roundId })}</td>
        <td className="px-2 py-2.5 text-center">
          <span
            className={clsx(
              "inline-grid h-7 w-7 place-items-center rounded-full text-xs font-bold text-white",
              betDisplayColor ? `bg-gradient-to-br ${COLOR_META[betDisplayColor].className}` : "bg-slate-300",
            )}
          >
            {bet.number !== null ? bet.number : bet.color?.[0]?.toUpperCase() ?? "?"}
          </span>
        </td>
        <td className="px-2 py-2.5 text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
          {formatCurrency(bet.amount)}
        </td>
        <td className="px-3 py-2.5 text-right">
          <p
            className={clsx(
              "text-xs font-semibold capitalize",
              bet.status === "won"
                ? "text-emerald-700 dark:text-emerald-300"
                : bet.status === "lost"
                  ? "text-red-700 dark:text-red-300"
                  : "text-slate-500 dark:text-slate-400",
            )}
          >
            {bet.status}
          </p>
          {bet.payout ? (
            <p className="text-[10px] text-slate-400">{formatCurrency(bet.payout)}</p>
          ) : null}
        </td>
      </tr>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-white/10 dark:bg-white/[0.04]">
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
          <p className="text-xs font-semibold text-slate-950 dark:text-white">
            {formatRoundLabel({ roundId: bet.roundId })}
          </p>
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
            bet.status === "won"
              ? "text-emerald-700 dark:text-emerald-300"
              : bet.status === "lost"
                ? "text-red-700 dark:text-red-300"
                : "text-slate-500 dark:text-slate-400",
          )}
        >
          {bet.status}
          {bet.payout ? ` · ${formatCurrency(bet.payout)}` : ""}
        </p>
      </div>
    </div>
  );
}

interface UserBetHistoryListProps {
  compact?: boolean;
  showFilters?: boolean;
  limit?: number;
}

export function UserBetHistoryList({
  compact = false,
  showFilters = true,
  limit = 20,
}: UserBetHistoryListProps) {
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
        limit,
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
  }, [limit, page, status, type]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  if (compact) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400">
              <th className="px-3 py-2 font-semibold">Period</th>
              <th className="px-2 py-2 text-center font-semibold">Select</th>
              <th className="px-2 py-2 text-right font-semibold">Point</th>
              <th className="px-3 py-2 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && bets.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
                  Loading your orders…
                </td>
              </tr>
            ) : null}

            {!isLoading && error ? (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-red-600 dark:text-red-300">
                  {error}
                </td>
              </tr>
            ) : null}

            {!isLoading && !error && bets.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
                  No bets placed yet.
                </td>
              </tr>
            ) : null}

            {bets.map((bet) => (
              <ColorBetRow key={bet.id} bet={bet} compact />
            ))}
          </tbody>
        </table>

        {pagination && pagination.totalPages > 1 ? (
          <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-3 py-2 dark:border-white/10">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((c) => Math.max(1, c - 1))}
            >
              Prev
            </Button>
            <p className="text-[10px] text-slate-400">
              {pagination.page}/{pagination.totalPages}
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
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {showFilters ? (
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs text-slate-400">
            Type
            <select
              value={type}
              onChange={(e) => {
                setPage(1);
                setType(e.target.value as "" | ApiBetType);
              }}
              className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-950 outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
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
              className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-950 outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader />
        </div>
      ) : null}

      {error ? <p className="text-xs text-red-600 dark:text-red-300">{error}</p> : null}

      {!isLoading && !error ? (
        <div className="space-y-2">
          {bets.length === 0 ? (
            <p className="text-xs text-slate-400">No bets match your filters.</p>
          ) : (
            bets.map((bet) => <ColorBetRow key={bet.id} bet={bet} />)
          )}
        </div>
      ) : null}

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between gap-2">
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
  );
}
