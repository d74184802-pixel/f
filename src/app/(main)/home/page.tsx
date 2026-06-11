"use client";

import { useRouter } from "next/navigation";
import clsx from "clsx";
import { motion } from "framer-motion";
import { Flame, Gamepad2, ShieldCheck, Sparkles, Trophy } from "lucide-react";

import { AppShell } from "@/src/components/layout/AppShell";
import { GameCard } from "@/src/components/home/GameCard";
import { TelegramCommunityCard } from "@/src/components/home/TelegramCommunityCard";
import { ReferralCard } from "@/src/components/profile/ReferralCard";
import { GAME_CATALOG } from "@/src/config/games";
import { routes } from "@/src/config/routes";
import { useReferral } from "@/src/hooks/useReferral";
import { useAuthStore } from "@/src/store/useAuthStore";
import { MOCK_LEADERBOARD } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";

const liveGameCount = GAME_CATALOG.filter((game) => game.live && game.href).length;

const rankStyles: Record<number, string> = {
  1: "bg-amber-50 text-amber-700 ring-amber-200",
  2: "bg-slate-100 text-slate-600 ring-slate-200",
  3: "bg-orange-50 text-orange-700 ring-orange-200",
};

export default function HomePage() {
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.role);
  const { status: referralStatus, isLoading: isReferralLoading } = useReferral();


  return (
    <AppShell>
      <div className="space-y-5">

      <TelegramCommunityCard />
        <section>
          <div className="mb-3 flex items-end justify-between px-0.5">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">All games</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Tap a card to start playing</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {GAME_CATALOG.map((game, index) => (
              <GameCard
                key={game.id}
                game={game}
                delay={0.05 + index * 0.05}
                onClick={game.href ? () => router.push(game.href!) : undefined}
              />
            ))}
          </div>
        </section>

        {role !== "admin" ? (
          <ReferralCard status={referralStatus} isLoading={isReferralLoading} detailsHref={routes.profileReferral} />
        ) : null}


        <section className="glass-card rounded-2xl p-3.5">
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Your snapshot</h2>
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: Flame, label: "Hot rounds", value: "28", tone: "text-orange-500" },
              { icon: Trophy, label: "Win rate", value: "62%", tone: "text-amber-500" },
              { icon: ShieldCheck, label: "KYC", value: user?.kycStatus ?? "verified", tone: "text-emerald-600" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-200/90 bg-white p-2.5 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <div className={clsx("mb-2 inline-flex rounded-lg bg-slate-50 p-1.5 dark:bg-white/5", stat.tone)}>
                    <Icon size={14} aria-hidden />
                  </div>
                  <p className="text-base font-black capitalize leading-none text-slate-950 dark:text-white">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-[10px] leading-tight text-slate-500 dark:text-slate-400">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="glass-card rounded-2xl p-3.5">
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
              <Sparkles size={14} aria-hidden />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Top payouts</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Recent big wins</p>
            </div>
          </div>

          <div className="space-y-2">
            {MOCK_LEADERBOARD.map((entry) => (
              <div
                key={entry.rank}
                className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 dark:border-transparent dark:bg-white/[0.04]"
              >
                <span
                  className={clsx(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-black ring-1",
                    rankStyles[entry.rank] ?? "bg-white text-slate-500 ring-slate-200",
                  )}
                >
                  {entry.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-950 dark:text-white">{entry.player}</p>
                  <p className="truncate text-[10px] capitalize text-slate-500 dark:text-slate-400">
                    {entry.color} · {formatCurrency(entry.amount)}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-black text-emerald-600 dark:text-emerald-300">
                  {formatCurrency(entry.payout)}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
