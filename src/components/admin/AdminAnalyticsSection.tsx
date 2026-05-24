"use client";

import { useEffect } from "react";
import clsx from "clsx";
import { BarChart3, Coins, RefreshCw, Users } from "lucide-react";
import { formatAnalyticsRole } from "@/src/api/analytics.api";
import type { BetPlacementAnalytics } from "@/src/api/analytics.api";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import { useAdminStore } from "@/src/store/useAdminStore";
import { COLOR_META, NUMBER_CHOICES } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { formatRoundLabel } from "@/src/utils/round";
import type { ColorChoice } from "@/src/types/game.types";

const COLOR_KEYS: { key: "RED" | "GREEN" | "VIOLET"; ui: ColorChoice }[] = [
  { key: "RED", ui: "red" },
  { key: "GREEN", ui: "green" },
  { key: "VIOLET", ui: "violet" },
];

function PlacementsBlock({
  title,
  data,
  accent,
}: {
  title: string;
  data: BetPlacementAnalytics;
  accent?: "emerald" | "amber";
}) {
  const colorTotal = data.RED + data.GREEN + data.VIOLET;
  const maxNumber = Math.max(...data.numbers, 1);

  return (
    <div
      className={clsx(
        "rounded-xl border p-3",
        accent === "amber" ? "border-amber-400/20 bg-amber-400/5" : "border-white/10 bg-slate-950/40",
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{title}</p>
        <p className="text-[10px] text-slate-500">
          {data.totalBets} bets · {formatCurrency(data.totalBetAmount)}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {COLOR_KEYS.map(({ key, ui }) => (
          <div
            key={key}
            className={clsx(
              "rounded-lg border border-white/10 p-2",
              ui === "red" && "border-red-400/20",
              ui === "green" && "border-emerald-400/20",
              ui === "violet" && "border-violet-400/20",
            )}
          >
            <p className="text-[10px] text-slate-400">{COLOR_META[ui].label}</p>
            <p className="mt-0.5 text-sm font-black">{formatCurrency(data[key])}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-5 gap-1.5">
        {NUMBER_CHOICES.map((number) => {
          const amount = data.numbers[number] ?? 0;

          return (
            <div key={number} className="rounded-lg border border-white/10 bg-white/[0.03] p-1.5 text-center">
              <p className="text-[10px] font-black">{number}</p>
              <p className="mt-0.5 text-[9px] font-semibold text-slate-300">{formatCurrency(amount)}</p>
              <div className="mx-auto mt-1 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-emerald-400/70"
                  style={{ width: `${Math.max(amount > 0 ? 8 : 0, (amount / maxNumber) * 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {colorTotal > 0 ? (
        <p className="mt-2 text-[10px] text-slate-500">Color stakes: {formatCurrency(colorTotal)}</p>
      ) : null}
    </div>
  );
}

export function AdminAnalyticsSection() {
  const currentRoundBets = useAdminStore((state) => state.currentRoundBets);
  const systemBalance = useAdminStore((state) => state.systemBalance);
  const isAnalyticsLoading = useAdminStore((state) => state.isAnalyticsLoading);
  const fetchAdminAnalytics = useAdminStore((state) => state.fetchAdminAnalytics);
  const analyticsRefreshKey = useAdminStore((state) => state.analyticsRefreshKey);

  useEffect(() => {
    void fetchAdminAnalytics().catch(() => undefined);
  }, [fetchAdminAnalytics]);

  useEffect(() => {
    if (analyticsRefreshKey === 0) {
      return;
    }
    void fetchAdminAnalytics({ silent: true }).catch(() => undefined);
  }, [analyticsRefreshKey, fetchAdminAnalytics]);

  const isInitialLoading = isAnalyticsLoading && !currentRoundBets && !systemBalance;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins className="text-emerald-300" size={18} />
            <div>
              <h2 className="text-lg font-black">System balance</h2>
              <p className="text-xs text-slate-400">Total user balances & active round summary</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-9 gap-1 px-2"
            isLoading={isAnalyticsLoading}
            onClick={() => void fetchAdminAnalytics()}
          >
            <RefreshCw size={14} />
            Refresh
          </Button>
        </div>

        {isInitialLoading ? (
          <div className="flex justify-center py-8">
            <Loader />
          </div>
        ) : systemBalance ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3">
                <p className="text-xs text-slate-400">System balance</p>
                <p className="mt-1 text-xl font-black">{formatCurrency(systemBalance.systemBalance)}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/40 p-3">
                <p className="text-xs text-slate-400">Total users</p>
                <p className="mt-1 text-xl font-black">{systemBalance.totalUsers}</p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-white/10 bg-slate-950/40 p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Active round</p>
              <p className="font-bold">{formatRoundLabel({ roundId: systemBalance.currentRound.roundId })}</p>
              <p className="mt-1 text-sm text-slate-300">
                {systemBalance.currentRound.totalBets} bets · {formatCurrency(systemBalance.currentRound.totalBetAmount)} ·
                Timer {systemBalance.currentRound.timer}s
              </p>
            </div>

            {systemBalance.balancesByRole.length > 0 ? (
              <div className="mt-3">
                <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <Users size={12} />
                  By role
                </p>
                <div className="space-y-1.5">
                  {systemBalance.balancesByRole.map((row) => (
                    <div
                      key={row.role}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm"
                    >
                      <span className="font-medium">{formatAnalyticsRole(row.role)}</span>
                      <span className="text-slate-400">
                        {row.userCount} users · {formatCurrency(row.totalBalance)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-slate-400">Unable to load system balance.</p>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="mb-3 flex items-center gap-2">
          <BarChart3 className="text-violet-300" size={18} />
          <div>
            <h2 className="text-lg font-black">Current round placements</h2>
            <p className="text-xs text-slate-400">
              {currentRoundBets
                ? `${formatRoundLabel({ roundId: currentRoundBets.roundId })} · Timer ${currentRoundBets.timer}s`
                : "Color & number stakes for the active round"}
            </p>
          </div>
        </div>

        {isInitialLoading ? (
          <div className="flex justify-center py-8">
            <Loader />
          </div>
        ) : currentRoundBets ? (
          <div className="space-y-3">
            <PlacementsBlock title="All bets (this round)" data={currentRoundBets.placements} />
            <PlacementsBlock title="Pending only" data={currentRoundBets.pendingPlacements} accent="amber" />
          </div>
        ) : (
          <p className="text-sm text-slate-400">No current round data.</p>
        )}
      </section>
    </div>
  );
}
