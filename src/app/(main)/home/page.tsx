"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Flame,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";

import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { BalanceCard } from "@/src/components/wallet/BalanceCard";
import { TransactionList } from "@/src/components/wallet/TransactionList";

import { routes } from "@/src/config/routes";

import { useAuthStore } from "@/src/store/useAuthStore";
import { useWalletStore } from "@/src/store/useWalletStore";

import { MOCK_LEADERBOARD } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";

export default function HomePage() {
  const router = useRouter();

  const user = useAuthStore((state) => state.user);

  const transactions = useWalletStore(
    (state) => state.transactions,
  );

  return (
    <AppShell>
      <div className="space-y-3">
        {/* HERO */}
        <section className="flex flex-col gap-3">
          <motion.div
            className="glass-card overflow-hidden rounded-xl p-3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex flex-col gap-3">
              <div>
                <p className="mb-2 inline-flex rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  Live color market
                </p>

                <h1 className="text-2xl font-black tracking-tight">
                  Welcome back,{" "}
                  {user?.name?.split(" ")[0] ?? "Player"}
                </h1>

                <p className="mt-2 max-w-md text-xs leading-5 text-slate-300">
                  Pick a color, lock your amount, and
                  watch the result settle live.
                </p>
              </div>

              <Button
                size="sm"
                icon={<ArrowRight size={14} />}
                onClick={() => router.push(routes.game)}
              >
                Play Now
              </Button>
            </div>

            {/* STATS */}
            <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
              {[
                {
                  icon: Flame,
                  label: "Hot rounds",
                  value: "28",
                },
                {
                  icon: Trophy,
                  label: "Win rate",
                  value: "62%",
                },
                {
                  icon: ShieldCheck,
                  label: "KYC",
                  value:
                    user?.kycStatus ?? "verified",
                },
              ].map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="min-w-24 rounded-xl border border-white/10 bg-white/[0.04] p-2"
                  >
                    <Icon
                      className="mb-2 text-emerald-300"
                      size={16}
                    />

                    <p className="text-lg font-black capitalize">
                      {stat.value}
                    </p>

                    <p className="text-[10px] text-slate-400">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* TOP PAYOUTS */}
          <div className="glass-card rounded-xl p-3">
            <div className="mb-2 flex items-center gap-1">
              <Sparkles
                className="text-violet-300"
                size={16}
              />

              <h2 className="text-sm font-bold">
                Top Payouts
              </h2>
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
                      {entry.color} ·{" "}
                      {formatCurrency(entry.amount)}
                    </p>
                  </div>

                  <p className="text-sm font-black text-emerald-300">
                    {formatCurrency(entry.payout)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BALANCE + STREAM */}
        {/* <div className="flex flex-col gap-3">
          <BalanceCard />

          <section className="glass-card rounded-xl p-3">
            <div className="mb-2 flex items-center gap-1">
              <Activity
                className="text-emerald-300"
                size={16}
              />

              <h2 className="text-sm font-bold">
                Live Stream
              </h2>
            </div>

            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {["Red", "Green", "Violet"].map(
                (color, index) => (
                  <div
                    key={color}
                    className="min-w-20 rounded-lg border border-white/10 bg-white/[0.04] p-2"
                  >
                    <p className="text-[10px] text-slate-400">
                      {color}
                    </p>

                    <p className="mt-1 text-xs font-black">
                      {formatCurrency(
                        [18200, 24100, 6900][index] ?? 0,
                      )}
                    </p>
                  </div>
                ),
              )}
            </div>
          </section>
        </div> */}

        {/* TRANSACTIONS */}
        <TransactionList
          transactions={transactions.slice(0, 4)}
        />
      </div>
    </AppShell>
  );
}