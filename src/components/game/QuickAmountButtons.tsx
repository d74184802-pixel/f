"use client";

import clsx from "clsx";

interface QuickAmountButtonsProps {
  amounts: number[];
  value: number;
  disabled?: boolean;
  compact?: boolean;
  onSelect: (amount: number) => void;
}

export function QuickAmountButtons({ amounts, value, disabled, compact, onSelect }: QuickAmountButtonsProps) {
  return (
    <div className={clsx("flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none", compact ? "mt-1.5" : "mt-3 gap-2 pb-1")}>
      {amounts.map((amount) => {
        const isActive = value === amount;
        return (
          <button
            key={amount}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(amount)}
            className={clsx(
              compact ? "min-h-8 min-w-14 rounded-full border px-2.5 text-xs font-semibold" : "min-h-9 min-w-16 rounded-full border px-3 text-sm font-semibold",
              "shadow-sm transition disabled:cursor-not-allowed disabled:opacity-45",
              isActive
                ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-300/40 dark:bg-emerald-300/20 dark:text-emerald-100"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100 dark:hover:bg-white/[0.08]",
            )}
          >
            ₹{amount}
          </button>
        );
      })}
    </div>
  );
}
