"use client";

import { useEffect } from "react";
import Link from "next/link";
import { BarChart3, RefreshCw } from "lucide-react";
import type { BetPlacementAnalytics } from "@/src/api/analytics.api";
import { ColorSwatch } from "@/src/components/admin/ColorSwatch";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import { routes } from "@/src/config/routes";
import { useAdminStore } from "@/src/store/useAdminStore";
import { NUMBER_CHOICES } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { ColorChoice } from "@/src/types/game.types";

const COLOR_KEYS: { key: "RED" | "GREEN" | "VIOLET"; ui: ColorChoice }[] = [
  { key: "RED", ui: "red" },
  { key: "GREEN", ui: "green" },
  { key: "VIOLET", ui: "violet" },
];

function PlacementsGrid({ data }: { data: BetPlacementAnalytics }) {
  const maxNumber = Math.max(...data.numbers, 1);

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {COLOR_KEYS.map(({ key, ui }) => (
          <div key={key} className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/40 px-2 py-2">
            <ColorSwatch color={ui} size="md" />
            <p className="text-sm font-black">{formatCurrency(data[key])}</p>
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
    </>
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
    <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="text-violet-300" size={18} />
          <div>
            <h2 className="text-base font-black">Round activity</h2>
            <p className="text-[11px] text-slate-500">
              User balances & live stakes ·{" "}
              <Link href={routes.adminRisk} className="text-emerald-300 hover:underline">
                House risk →
              </Link>
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-9 w-9 p-0"
          isLoading={isAnalyticsLoading}
          onClick={() => void fetchAdminAnalytics()}
          aria-label="Refresh"
        >
          <RefreshCw size={14} />
        </Button>
      </div>

      {isInitialLoading ? (
        <div className="flex justify-center py-8">
          <Loader />
        </div>
      ) : (
        <>
          <div className="mb-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2">
              <p className="text-[10px] text-slate-500">User balances</p>
              <p className="text-lg font-black">
                {systemBalance ? formatCurrency(systemBalance.systemBalance) : "—"}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2">
              <p className="text-[10px] text-slate-500">Users</p>
              <p className="text-lg font-black">{systemBalance?.totalUsers ?? "—"}</p>
            </div>
          </div>

          {currentRoundBets ? (
            <PlacementsGrid data={currentRoundBets.placements} />
          ) : (
            <p className="text-sm text-slate-400">No placement data for this round.</p>
          )}
        </>
      )}
    </section>
  );
}
