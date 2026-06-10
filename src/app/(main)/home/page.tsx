"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Flame, Palette, PlaneTakeoff, ShieldCheck, Sparkles, Trophy } from "lucide-react";

import { AppShell } from "@/src/components/layout/AppShell";
import { GameHighlightCard } from "@/src/components/home/GameHighlightCard";
import { TelegramCommunityCard } from "@/src/components/home/TelegramCommunityCard";

import { routes } from "@/src/config/routes";

import { ReferralCard } from "@/src/components/profile/ReferralCard";
import { useReferral } from "@/src/hooks/useReferral";
import { useAuthStore } from "@/src/store/useAuthStore";

import { MOCK_LEADERBOARD } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";

const GAME_CARDS = [
  {
    title: "Color Trading",
    subtitle: "Live rounds",
    description: "Pick red, green, or violet. Lock your stake before the timer ends.",
    badge: "Popular",
    icon: Palette,
    accentClass: "border-emerald-300/50 bg-emerald-400/25 text-emerald-100",
    borderClass: "border-emerald-400/35 hover:border-emerald-300/55",
    gradientClass: "from-red-600/45 via-emerald-600/35 to-violet-600/40",
    glowClass: "shadow-[0_8px_32px_rgba(16,185,129,0.22)]",
    iconClass: "border-emerald-300/40 bg-emerald-500/30 text-emerald-100",
    href: routes.game,
  },
  {
    title: "Aviator",
    subtitle: "Crash multiplier",
    description: "Ride the multiplier and cash out before the plane flies away.",
    badge: "Hot",
    icon: PlaneTakeoff,
    accentClass: "border-orange-300/50 bg-orange-500/30 text-orange-50",
    borderClass: "border-orange-400/40 hover:border-orange-300/60",
    gradientClass: "from-red-600/50 via-orange-500/40 to-amber-600/25",
    glowClass: "shadow-[0_8px_32px_rgba(249,115,22,0.25)]",
    iconClass: "border-orange-300/45 bg-orange-500/35 text-orange-50",
    href: routes.aviator,
  },
] as const;

export default function HomePage() {
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.role);
  const { status: referralStatus, isLoading: isReferralLoading } = useReferral();

  return (
    <AppShell>
      <div className="space-y-4">
        <motion.header
          className="px-0.5"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="mb-2 inline-flex rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
            Live games
          </p>
          <h1 className="text-2xl font-black tracking-tight">
            Welcome back, {user?.name?.split(" ")[0] ?? "Player"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">Choose a game to start playing.</p>
        </motion.header>

        <section className="grid grid-cols-2 gap-2.5">
          {GAME_CARDS.map((game, index) => (
            <GameHighlightCard
              key={game.href}
              title={game.title}
              subtitle={game.subtitle}
              description={game.description}
              badge={game.badge}
              icon={game.icon}
              accentClass={game.accentClass}
              borderClass={game.borderClass}
              gradientClass={game.gradientClass}
              glowClass={game.glowClass}
              iconClass={game.iconClass}
              compact
              delay={0.08 + index * 0.08}
              onClick={() => router.push(game.href)}
            />
          ))}
        </section>

        {role !== "admin" ? (
          <ReferralCard status={referralStatus} isLoading={isReferralLoading} detailsHref={routes.profileReferral} />
        ) : null}

        <TelegramCommunityCard />

        <div className="glass-card rounded-xl p-3">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {[
              { icon: Flame, label: "Hot rounds", value: "28" },
              { icon: Trophy, label: "Win rate", value: "62%" },
              { icon: ShieldCheck, label: "KYC", value: user?.kycStatus ?? "verified" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="min-w-[5.5rem] flex-1 rounded-xl border border-white/10 bg-white/[0.04] p-2.5"
                >
                  <Icon className="mb-2 text-emerald-300" size={16} />
                  <p className="text-lg font-black capitalize">{stat.value}</p>
                  <p className="text-[10px] text-slate-400">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-card rounded-xl p-3">
          <div className="mb-2 flex items-center gap-1">
            <Sparkles className="text-violet-300" size={16} />
            <h2 className="text-sm font-bold">Top Payouts</h2>
          </div>

          <div className="space-y-2">
            {MOCK_LEADERBOARD.map((entry) => (
              <div
                key={entry.rank}
                className="flex items-center justify-between rounded-lg bg-white/[0.04] p-2"
              >
                <div>
                  <p className="text-xs font-semibold">
                    #{entry.rank} {entry.player}
                  </p>
                  <p className="text-[10px] capitalize text-slate-400">
                    {entry.color} · {formatCurrency(entry.amount)}
                  </p>
                </div>
                <p className="text-sm font-black text-emerald-300">{formatCurrency(entry.payout)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
