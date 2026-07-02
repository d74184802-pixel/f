"use client";

import Link from "next/link";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import {
  Clock,
  Coins,
  Gift,
  Hash,
  Palette,
  Target,
  Users,
  Wallet,
} from "lucide-react";
import { routes } from "@/src/config/routes";
import type { ReferralStatus } from "@/src/types/referral.types";
import {
  COLOR_META,
  LOCK_BEFORE_END_SECONDS,
  MAX_BET_AMOUNT,
  MIN_BET_AMOUNT,
  NUMBER_MULTIPLIER_SPECIAL,
  NUMBER_MULTIPLIER_STANDARD,
  QUICK_BET_AMOUNTS,
  ROUND_DURATION_SECONDS,
} from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { ColorChoice, NumberChoice } from "@/src/types/game.types";
import { getDisplayColorForNumber } from "@/src/utils/payout";

interface GameRulesContentProps {
  referralStatus?: ReferralStatus | null;
}

interface RuleSectionProps {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}

function RuleSection({ icon: Icon, title, children }: RuleSectionProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
          <Icon size={16} />
        </span>
        <h3 className="text-sm font-black text-slate-950 dark:text-white">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function PayoutRow({ label, amount, payout }: { label: string; amount: number; payout: number }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2 text-xs dark:bg-white/[0.03]">
      <span className="text-slate-600 dark:text-slate-300">{label}</span>
      <span className="shrink-0 font-bold text-emerald-600 dark:text-emerald-300">
        {formatCurrency(amount)} → {formatCurrency(payout)}
      </span>
    </div>
  );
}

const NUMBER_ROWS: NumberChoice[][] = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9, 0],
];

const EXAMPLE_BET = 100;

export function GameRulesContent({ referralStatus }: GameRulesContentProps) {
  const colors: ColorChoice[] = ["red", "green", "violet"];

  return (
    <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
      <RuleSection icon={Target} title="How to play">
        <ol className="list-decimal space-y-2 pl-4 text-xs leading-relaxed">
          <li>Each round lasts {ROUND_DURATION_SECONDS} seconds. Watch the countdown timer.</li>
          <li>
            Tap a color (Red, Green, or Violet) or a number (0–9) before betting closes in the last{" "}
            {LOCK_BEFORE_END_SECONDS} seconds.
          </li>
          <li>Enter your stake and confirm. The amount is deducted from your wallet balance.</li>
          <li>When the round ends, a winning number and color are revealed. Winnings are credited instantly.</li>
        </ol>
      </RuleSection>

      <RuleSection icon={Clock} title="Round timing">
        <p className="text-xs leading-relaxed">
          Betting is open for the first {ROUND_DURATION_SECONDS - LOCK_BEFORE_END_SECONDS} seconds of each round.
          During the final {LOCK_BEFORE_END_SECONDS} seconds, bets are locked and no new wagers are accepted.
        </p>
      </RuleSection>

      <RuleSection icon={Palette} title="Color bets">
        <p className="mb-2 text-xs leading-relaxed">
          Pick Red, Green, or Violet. You win if the round result matches your color.
        </p>
        <div className="space-y-1.5">
          {colors.map((color) => {
            const meta = COLOR_META[color];
            return (
              <div
                key={color}
                className="flex items-center justify-between rounded-lg bg-white px-2.5 py-2 text-xs dark:bg-white/[0.03]"
              >
                <span className="font-semibold text-slate-950 dark:text-white">{meta.label}</span>
                <span>
                  Pays <span className="font-bold text-emerald-600 dark:text-emerald-300">{meta.multiplier}x</span>{" "}
                  <span className="text-slate-500">({meta.oddsLabel})</span>
                </span>
              </div>
            );
          })}
        </div>
      </RuleSection>

      <RuleSection icon={Hash} title="Number bets">
        <p className="mb-2 text-xs leading-relaxed">
          Pick an exact number from 0 to 9. Higher payout, but you must match the exact result.
        </p>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-2 text-xs dark:bg-white/[0.03]">
            <span className="font-semibold text-slate-950 dark:text-white">Numbers 1, 2, 3, 4, 6, 7, 8, 9</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-300">{NUMBER_MULTIPLIER_STANDARD}x</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-2 text-xs dark:bg-white/[0.03]">
            <span className="font-semibold text-slate-950 dark:text-white">Numbers 0 and 5</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-300">{NUMBER_MULTIPLIER_SPECIAL}x</span>
          </div>
        </div>
      </RuleSection>

      <RuleSection icon={Palette} title="Number → color chart">
        <p className="mb-2 text-xs leading-relaxed">
          Each number maps to a result color. Even numbers are Red, odd numbers are Green, and 0 &amp; 5 are Violet.
        </p>
        <div className="space-y-1">
          {NUMBER_ROWS.map((row) => (
            <div key={row.join("-")} className="grid grid-cols-5 gap-1">
              {row.map((number) => {
                const color = getDisplayColorForNumber(number);
                const meta = COLOR_META[color];
                return (
                  <div
                    key={number}
                    className={clsx(
                      "rounded-lg bg-gradient-to-br px-1 py-2 text-center text-xs font-bold text-white",
                      meta.className,
                    )}
                  >
                    {number}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </RuleSection>


      <RuleSection icon={Coins} title="Payout examples">
        <p className="mb-2 text-xs leading-relaxed">
          Examples with a {formatCurrency(EXAMPLE_BET)} bet. 10% winning fee is deducted from the payout.
        </p>
      </RuleSection>

      <RuleSection icon={Gift} title="Referral program">
        <div className="space-y-2 text-xs leading-relaxed">
          <div className="flex items-start gap-2 rounded-lg bg-white p-2.5 dark:bg-white/[0.03]">
            <Users size={16} className="mt-0.5 shrink-0 text-slate-400" />
            <div>
              <p className="font-semibold text-slate-950 dark:text-white">Invite friends</p>
              <p className="mt-1 text-slate-500">
                Share your referral code when friends sign up. Your code is available in Profile → Referral.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 p-3">
            <p className="font-semibold text-emerald-700 dark:text-emerald-200">Signup bonus</p>
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              New users who sign up with a valid referral code receive{" "}
              <span className="font-bold">
                {formatCurrency(referralStatus?.signupBonus ?? 100)}
              </span>{" "}
              in their wallet.
            </p>
          </div>

          <div className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 p-3">
            <p className="font-semibold text-emerald-700 dark:text-emerald-200">Referrer bonus</p>
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              The referrer receives{" "}
              <span className="font-bold">
                {formatCurrency(referralStatus?.referrerBonus ?? 100)}
              </span>{" "}
              for every new user who signs up with their code.
            </p>
          </div>

          {referralStatus?.commissionPlan ? (
            <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-[10px] uppercase tracking-wider text-slate-500 dark:bg-white/[0.04]">
                  <tr>
                    <th className="px-2.5 py-2 font-semibold">Level</th>
                    <th className="px-2.5 py-2 font-semibold">Your share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                  {referralStatus.commissionPlan.levels.map((level) => (
                    <tr key={level.level}>
                      <td className="px-2.5 py-2">
                        <p className="font-semibold text-slate-950 dark:text-white">Level {level.level}</p>
                        <p className="text-[10px] text-slate-500">{level.description}</p>
                      </td>
                      <td className="px-2.5 py-2 font-bold text-emerald-600 dark:text-emerald-300">
                        {level.feeSharePercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-t border-slate-200 px-2.5 py-2 text-[10px] text-slate-500 dark:border-white/10">
                Commission is calculated from a {referralStatus.commissionPlan.platformFeePercent}% platform fee on
                bets placed by players in your referral chain. Earnings are credited to your wallet.
              </p>
            </div>
          ) : null}

          <Link
            href={routes.profileReferral}
            className="inline-flex text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-300"
          >
            View your referral code &amp; earnings →
          </Link>
        </div>
      </RuleSection>
    </div>
  );
}
