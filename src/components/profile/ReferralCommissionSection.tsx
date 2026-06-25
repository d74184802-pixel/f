"use client";

import { Gift } from "lucide-react";
import type { ReferralStatus } from "@/src/types/referral.types";
import { formatCurrency } from "@/src/utils/formatCurrency";

interface ReferralCommissionSectionProps {
  status: ReferralStatus;
  compact?: boolean;
}

export function ReferralCommissionSection({
  status,
  compact = false,
}: ReferralCommissionSectionProps) {
  const bonus = status.signupBonus;

  if (compact) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          Referral bonus
        </p>
        <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
          Friends who sign up with your code get{" "}
          <span className="font-bold text-emerald-600 dark:text-emerald-300">
            {formatCurrency(bonus)}
          </span>{" "}
          in their wallet.
        </p>
      </div>
    );
  }

  return (
    <section className="glass-card rounded-2xl p-4">
      <div className="mb-4 flex items-center gap-2">
        <Gift className="text-emerald-400" size={18} />
        <h2 className="text-lg font-black text-slate-950 dark:text-white">
          Referral bonus
        </h2>
      </div>

      <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-200">
          New signup reward
        </p>
        <p className="mt-1 text-3xl font-black text-emerald-600 dark:text-emerald-300">
          {formatCurrency(bonus)}
        </p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {status.signupPlan.description}
        </p>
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
    </section>
  );
}
