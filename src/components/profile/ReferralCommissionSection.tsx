"use client";

import { Coins } from "lucide-react";
import type { ReferralStatus } from "@/src/types/referral.types";
import { formatCurrency } from "@/src/utils/formatCurrency";

interface ReferralCommissionSectionProps {
  status: ReferralStatus;
  compact?: boolean;
}

function CommissionLevelsTable({ status }: { status: ReferralStatus }) {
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
          {status.commissionPlan.levels.map((level) => (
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
    </div>
  );
}

export function ReferralCommissionSection({
  status,
  compact = false,
}: ReferralCommissionSectionProps) {
  const { earnings } = status;

  if (compact) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          Commission rates
        </p>
        <CommissionLevelsTable status={status} />
      </div>
    );
  }

  return (
    <section className="glass-card rounded-2xl p-4">
      <div className="mb-4 flex items-center gap-2">
        <Coins className="text-emerald-400" size={18} />
        <h2 className="text-lg font-black text-slate-950 dark:text-white">
          Earn from referrals
        </h2>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Total earned
          </p>
          <p className="mt-1 text-lg font-black text-emerald-500 dark:text-emerald-300">
            {formatCurrency(earnings.totalEarned)}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Level 1
          </p>
          <p className="mt-1 text-lg font-black">
            {formatCurrency(earnings.earningsByLevel.level1)}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            L2 + L3
          </p>
          <p className="mt-1 text-lg font-black">
            {formatCurrency(
              earnings.earningsByLevel.level2 + earnings.earningsByLevel.level3
            )}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <CommissionLevelsTable status={status} />
      </div>

      {earnings.commissionCount > 0 ? (
        <p className="mt-3 text-xs text-slate-500">
          {earnings.commissionCount} commission
          {earnings.commissionCount === 1 ? "" : "s"} credited to your wallet.
        </p>
      ) : (
        <p className="mt-3 text-xs text-slate-500">
          Earnings appear here after players in your referral chain place bets.
        </p>
      )}
    </section>
  );
}
