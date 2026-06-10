"use client";

import { Users } from "lucide-react";

interface ReferralCountBadgeProps {
  count: number;
  compact?: boolean;
}

export function ReferralCountBadge({ count, compact = false }: ReferralCountBadgeProps) {
  const label =
    count === 1 ? "1 user registered via your referral" : `${count} users registered via your referral`;

  if (compact) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Users size={16} />
            <span>Referral signups</span>
          </div>
          <p className="text-2xl font-black text-slate-950 dark:text-white">{count}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-sky-400/25 bg-sky-400/10 p-4">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-500/20 text-sky-600 dark:text-sky-200">
          <Users size={18} />
        </div>
        <div>
          <p className="text-3xl font-black text-slate-950 dark:text-white">{count}</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{label}</p>
        </div>
      </div>
    </div>
  );
}
