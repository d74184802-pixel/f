"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { Loader } from "@/src/components/common/Loader";
import {
  getAviatorHistoryApi,
  getAviatorUnavailableUserMessage,
  isAviatorApiUnavailable,
} from "@/src/api/aviator.api";
import { useInstantOrdersStore } from "@/src/store/useInstantOrdersStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { formatMultiplier } from "@/src/utils/aviatorMath";
import type { AviatorBet } from "@/src/types/aviator.types";
import type { GameOrdersGameId } from "@/src/types/gameOrders.types";
import type { InstantGameId } from "@/src/types/instant.types";
import { UserBetHistoryList } from "@/src/components/history/UserBetHistoryList";
import { getInstantHistoryApi } from "@/src/api/instant.api";
import { instantPlayToSessionOrder } from "@/src/utils/instantOrderRows";
import type { InstantSessionOrder } from "@/src/types/gameOrders.types";

const TONE_CLASS = {
  emerald: "bg-gradient-to-br from-emerald-500 to-emerald-700",
  amber: "bg-gradient-to-br from-amber-500 to-orange-600",
  sky: "bg-gradient-to-br from-sky-500 to-blue-700",
  rose: "bg-gradient-to-br from-rose-500 to-red-700",
  pending: "border border-white/10 bg-white/[0.08]",
} as const;

function InstantMyOrdersList({
  game,
  variant,
  compact = false,
}: {
  game: InstantGameId;
  variant: "light" | "dark";
  compact?: boolean;
}) {
  const allOrders = useInstantOrdersStore((state) => state.orders);
  const [savedOrders, setSavedOrders] = useState<InstantSessionOrder[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState(false);
  useEffect(() => {
    let active = true;
    void getInstantHistoryApi(game).then((bets) => {
      if (!active) return;
      setSavedOrders(bets.map((bet) => ({
        ...instantPlayToSessionOrder(game, {
          betId: bet.id, game, choice: bet.choice, outcome: bet.outcome,
          won: bet.status === "win" || bet.status === "won", status: bet.status === "active" ? "active" : undefined,
          amount: bet.amount, payout: bet.payout, grossWin: 0, fee: 0, netChange: 0, balance: 0,
        }),
        createdAt: bet.createdAt,
      })));
    }).catch(() => { if (active) setHistoryError(true); }).finally(() => { if (active) setLoadingHistory(false); });
    return () => { active = false; };
  }, [game]);
  const orders = useMemo(
    () => {
      const merged = new Map(savedOrders.map((order) => [order.id, order]));
      allOrders.filter((order) => order.game === game).forEach((order) => merged.set(order.id, order));
      return [...merged.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    [allOrders, game, savedOrders],
  );
  const isDark = variant === "dark";

  if (loadingHistory && orders.length === 0) return <div className="flex justify-center py-6"><Loader /></div>;
  if (historyError && orders.length === 0) return <p className="px-3 py-6 text-center text-xs text-red-500">Could not load your orders. Please try again later.</p>;

  if (orders.length === 0) {
    return (
      <p
        className={clsx(
          "text-center",
          compact ? "px-2 py-3 text-[10px]" : "px-3 py-6 text-xs",
          isDark ? "text-white/40" : "text-slate-500 dark:text-slate-400",
        )}
      >
        No bets yet. Play a round to see your orders here.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className={clsx("w-full min-w-[280px] text-left", compact ? "text-[10px]" : "text-xs")}>
        <thead>
          <tr
            className={clsx(
              "border-b font-semibold",
              isDark ? "border-white/10 text-white/45" : "border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400",
            )}
          >
            <th className={compact ? "px-2 py-1" : "px-3 py-2"}>Round</th>
            <th className={clsx("text-center", compact ? "px-1 py-1" : "px-2 py-2")}>Select</th>
            <th className={clsx("text-right", compact ? "px-1 py-1" : "px-2 py-2")}>Stake</th>
            <th className={clsx("text-right", compact ? "px-2 py-1" : "px-3 py-2")}>Result</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr
              key={order.id}
              className={clsx(
                "border-b",
                isDark
                  ? "border-white/[0.06] text-white/85"
                  : "border-slate-100 text-slate-800 dark:border-white/[0.06] dark:text-slate-200",
              )}
            >
              <td className={clsx("font-medium tabular-nums", compact ? "px-2 py-1.5" : "px-3 py-2.5")}>
                {order.roundId.slice(-6).toUpperCase()}
              </td>
              <td className={clsx("text-center", compact ? "px-1 py-1.5" : "px-2 py-2.5")}>
                <span
                  className={clsx(
                    "inline-grid place-items-center rounded-full font-bold text-white",
                    compact ? "h-5 min-w-5 px-0.5 text-[9px]" : "h-7 min-w-7 px-1 text-xs",
                    TONE_CLASS[order.selectTone in TONE_CLASS ? (order.selectTone as keyof typeof TONE_CLASS) : "pending"],
                  )}
                >
                  {order.select}
                </span>
              </td>
              <td
                className={clsx(
                  "text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-300",
                  compact ? "px-1 py-1.5" : "px-2 py-2.5",
                )}
              >
                {formatCurrency(order.amount)}
              </td>
              <td className={clsx("text-right", compact ? "px-2 py-1.5" : "px-3 py-2.5")}>
                <p
                  className={clsx(
                    "text-xs font-semibold capitalize",
                    order.status === "won"
                      ? "text-emerald-700 dark:text-emerald-300"
                      : order.status === "lost"
                        ? "text-red-700 dark:text-red-300"
                        : "text-slate-500 dark:text-slate-400",
                  )}
                >
                  {order.status}
                </p>
                {order.payout > 0 ? (
                  <p className="text-[10px] text-slate-400">{formatCurrency(order.payout)}</p>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AviatorBetRow({ bet, variant }: { bet: AviatorBet; variant: "light" | "dark" }) {
  const isDark = variant === "dark";

  return (
    <tr
      className={clsx(
        "border-b",
        isDark
          ? "border-white/[0.06] text-white/85"
          : "border-slate-100 text-slate-800 dark:border-white/[0.06] dark:text-slate-200",
      )}
    >
      <td className="px-3 py-2.5 font-medium tabular-nums">{bet.roundId.slice(-6)}</td>
      <td className="px-2 py-2.5 text-center">
        <span className="inline-grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-red-500 to-red-700 text-xs font-bold text-white">
          P{bet.slot}
        </span>
      </td>
      <td className="px-2 py-2.5 text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
        {formatCurrency(bet.amount)}
      </td>
      <td className="px-3 py-2.5 text-right">
        {bet.status === "cashed_out" && bet.cashOutMultiplier ? (
          <>
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {formatCurrency(bet.payout ?? 0)}
            </p>
            <p className="text-[10px] text-slate-400">@ {formatMultiplier(bet.cashOutMultiplier)}</p>
          </>
        ) : (
          <p
            className={clsx(
              "text-xs font-semibold capitalize",
              bet.status === "lost"
                ? "text-red-700 dark:text-red-300"
                : isDark
                  ? "text-white/50"
                  : "text-slate-500 dark:text-slate-400",
            )}
          >
            {bet.status.replace("_", " ")}
          </p>
        )}
      </td>
    </tr>
  );
}

function AviatorMyOrdersList({ variant }: { variant: "light" | "dark" }) {
  const [bets, setBets] = useState<AviatorBet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isDark = variant === "dark";

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getAviatorHistoryApi({ page: 1, limit: 20 });
      setBets(response.bets);
    } catch (err) {
      if (isAviatorApiUnavailable(err)) {
        setError(getAviatorUnavailableUserMessage(err));
      } else {
        setError("Could not load your Aviator orders.");
      }
      setBets([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader />
      </div>
    );
  }

  if (error) {
    return <p className={clsx("px-3 py-6 text-center text-xs", isDark ? "text-white/40" : "text-slate-500")}>{error}</p>;
  }

  if (bets.length === 0) {
    return (
      <p className={clsx("px-3 py-6 text-center text-xs", isDark ? "text-white/40" : "text-slate-500 dark:text-slate-400")}>
        No Aviator bets yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[320px] text-left text-xs">
        <thead>
          <tr
            className={clsx(
              "border-b font-semibold",
              isDark ? "border-white/10 text-white/45" : "border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400",
            )}
          >
            <th className="px-3 py-2">Round</th>
            <th className="px-2 py-2 text-center">Panel</th>
            <th className="px-2 py-2 text-right">Stake</th>
            <th className="px-3 py-2 text-right">Result</th>
          </tr>
        </thead>
        <tbody>
          {bets.map((bet) => (
            <AviatorBetRow key={bet.id} bet={bet} variant={variant} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface MyOrdersContentProps {
  game: GameOrdersGameId;
  variant?: "light" | "dark";
  compact?: boolean;
}

export function MyOrdersContent({ game, variant = "light", compact = false }: MyOrdersContentProps) {
  if (game === "color") {
    return <UserBetHistoryList compact showFilters={false} />;
  }

  if (game === "aviator") {
    return <AviatorMyOrdersList variant={variant} />;
  }

  return <InstantMyOrdersList key={game} game={game} variant={variant} compact={compact} />;
}
