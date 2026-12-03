"use client";

import { Coins, Gift } from "lucide-react";
import type { ReferralStatus } from "@/src/types/referral.types";
import { formatCurrency } from "@/src/utils/formatCurrency";

interface ReferralCommissionSectionProps {
  status: ReferralStatus;
  compact?: boolean;
}

function CommissionLevelsTable({ status }: { status: ReferralStatus }) {
  const levels = status.commissionPlan?.levels ?? [];
  const platformFeePercent = status.commissionPlan?.platformFeePercent ?? 2;

  if (levels.length === 0) {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-white/[0.04] text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-3 py-2 font-semibold">Level</th>
            <th className="px-3 py-2 font-semibold">Your share</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {levels.map((level) => (
            <tr key={level.level}>
              <td className="px-3 py-2.5">
                <p className="font-semibold text-slate-950 dark:text-white">
                  Level {level.level}
                </p>
                <p className="text-xs text-slate-500">{level.description}</p>
              </td>
              <td className="px-3 py-2.5 font-semibold text-emerald-600 dark:text-emerald-300">
                {level.feeSharePercent}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-white/10 px-3 py-2 text-[11px] text-slate-500">
        Commission is calculated from a {platformFeePercent}% platform fee on bets placed by
        players in your referral chain.
      </p>
    </div>
  );
}

export function ReferralCommissionSection({
  status,
  compact = false,
}: ReferralCommissionSectionProps) {
  const bonus = status.signupBonus ?? status.signupPlan?.signupBonus ?? 0;
  const earnings = status.earnings ?? {
    totalEarned: 0,
    commissionCount: 0,
    earningsByLevel: { level1: 0, level2: 0, level3: 0 },
    countsByLevel: { level1: 0, level2: 0, level3: 0 },
  };
  const referrerBonus = status.referrerBonus ?? status.referrerPlan?.referrerBonus ?? 0;

  if (compact) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
        <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">
          Referral bonus
        </p>
        <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
          Friends get{" "}
          <span className="font-bold text-emerald-600 dark:text-emerald-300">
            {formatCurrency(bonus)}
          </span>{" "}
          when they sign up with your code.
        </p>
        <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
          You get{" "}
          <span className="font-bold text-emerald-600 dark:text-emerald-300">
            {formatCurrency(referrerBonus)}
          </span>{" "}
          credited on every successful referral signup.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Total commission earned:{" "}
          <span className="font-bold text-emerald-600 dark:text-emerald-300">
            {formatCurrency(earnings.totalEarned)}
          </span>
        </p>
      </div>
    );
  }

  return (
    <section className="glass-card rounded-2xl p-4">
      <div className="mb-4 flex items-center gap-2">
        <Gift className="text-emerald-400" size={18} />
        <h2 className="text-lg font-black text-slate-950 dark:text-white">
          Referral program
        </h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-200">
            Signup bonus (new user)
          </p>
          <p className="mt-1 text-3xl font-black text-emerald-600 dark:text-emerald-300">
            {formatCurrency(bonus)}
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {status.signupPlan?.description ??
              `New users receive ${formatCurrency(bonus)} when they sign up with a referral code.`}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] p-4 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-200">
            Referrer bonus (you)
          </p>
          <p className="mt-1 text-3xl font-black text-emerald-600 dark:text-emerald-300">
            {formatCurrency(referrerBonus)}
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {status.referrerPlan?.description ??
              `You receive ${formatCurrency(referrerBonus)} when someone registers with your referral code and completes their first confirmed deposit.`}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center">
          <div className="flex items-center justify-center gap-2 text-slate-400">
            <Coins size={16} />
            <p className="text-[10px] font-semibold uppercase tracking-wider">Commission earned</p>
          </div>
          <p className="mt-2 text-3xl font-black text-white">
            {formatCurrency(earnings.totalEarned)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {earnings.commissionCount} commission{earnings.commissionCount === 1 ? "" : "s"} credited
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-white/10 bg-slate-950/40 px-2 py-2">
              <p className="text-[10px] text-slate-500">L1</p>
              <p className="text-sm font-black text-emerald-200">{formatCurrency(earnings.earningsByLevel.level1)}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-slate-950/40 px-2 py-2">
              <p className="text-[10px] text-slate-500">L2</p>
              <p className="text-sm font-black text-emerald-200">{formatCurrency(earnings.earningsByLevel.level2)}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-slate-950/40 px-2 py-2">
              <p className="text-[10px] text-slate-500">L3</p>
              <p className="text-sm font-black text-emerald-200">{formatCurrency(earnings.earningsByLevel.level3)}</p>
            </div>
          </div>
        </div>
      </div>

      {status.receivedSignupBonus > 0 ? (
        <p className="mt-3 text-sm font-semibold text-emerald-600 dark:text-emerald-300">
          You received {formatCurrency(status.receivedSignupBonus)} when you signed up with a referral code.
        </p>
      ) : (
        <p className="mt-3 text-xs text-slate-500">
          Share your code so friends get {formatCurrency(bonus)} when they join.
        </p>
      )}

      <div className="mt-4">
        <CommissionLevelsTable status={status} />
      </div>
    </section>
  );
}
