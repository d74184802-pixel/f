"use client";

import clsx from "clsx";

interface QuickAmountButtonsProps {
  amounts: number[];
  value: number;
  disabled?: boolean;
  onSelect: (amount: number) => void;
}

export function QuickAmountButtons({ amounts, value, disabled, onSelect }: QuickAmountButtonsProps) {
  return (
    <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
      {amounts.map((amount) => {
        const isActive = value === amount;
        return (
          <button
            key={amount}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(amount)}
            className={clsx(
              "min-h-9 min-w-16 rounded-full border px-3 text-sm font-semibold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-45",
              isActive
                ? "border-emerald-300/40 bg-emerald-300/20 text-emerald-100"
                : "border-white/10 bg-white/[0.06] text-slate-100 hover:bg-white/[0.08]",
            )}
          >
            ₹{amount}
          </button>
        );
      })}
    </div>
  );
}

