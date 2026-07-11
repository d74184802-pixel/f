"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { Minus, Plus } from "lucide-react";
import { QuickAmountButtons } from "@/src/components/game/QuickAmountButtons";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { MIN_BET_AMOUNT } from "@/src/utils/constants";

export function clampBetAmount(value: number, balance: number): number {
  const max = Math.max(MIN_BET_AMOUNT, balance);
  return Math.min(Math.max(MIN_BET_AMOUNT, value), max);
}

interface BetAmountStepperProps {
  amount: number;
  balance: number;
  disabled?: boolean;
  isOpen?: boolean;
  quickAmounts?: number[];
  onChange: (amount: number) => void;
}

export function BetAmountStepper({
  amount,
  balance,
  disabled = false,
  isOpen = true,
  quickAmounts = [10, 50, 100, 500],
  onChange,
}: BetAmountStepperProps) {
  const [step, setStep] = useState(
    quickAmounts.includes(amount) ? amount : (quickAmounts[2] ?? 100),
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (quickAmounts.includes(amount)) {
      setStep(amount);
    }
  }, [amount, isOpen, quickAmounts]);

  function selectQuick(value: number): void {
    setStep(value);
    onChange(clampBetAmount(value, balance));
  }

  function adjust(delta: number): void {
    onChange(clampBetAmount(amount + delta, balance));
  }

  const canDecrease = amount - step >= MIN_BET_AMOUNT;
  const canIncrease = amount + step <= balance;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <div className="border-b border-white/[0.06] px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Stake amount</p>
          <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
            Step {formatCurrency(step)}
          </span>
        </div>
      </div>

      <div className="px-4 py-5">
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={disabled || !canDecrease}
            onClick={() => adjust(-step)}
            className={clsx(
              "grid h-14 w-14 place-items-center rounded-2xl border-2 transition active:scale-95",
              canDecrease && !disabled
                ? "border-emerald-400/35 bg-gradient-to-b from-emerald-500/20 to-emerald-600/10 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:border-emerald-300/50"
                : "cursor-not-allowed border-white/8 bg-white/[0.03] text-white/20",
            )}
            aria-label={`Decrease bet by ${step}`}
          >
            <Minus size={22} strokeWidth={2.5} />
          </button>

          <div className="min-w-[9.5rem] rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-center shadow-inner">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">You bet</p>
            <p className="mt-1 text-[2rem] font-black leading-none tabular-nums tracking-tight text-white">
              {formatCurrency(amount)}
            </p>
          </div>

          <button
            type="button"
            disabled={disabled || !canIncrease}
            onClick={() => adjust(step)}
            className={clsx(
              "grid h-14 w-14 place-items-center rounded-2xl border-2 transition active:scale-95",
              canIncrease && !disabled
                ? "border-emerald-400/35 bg-gradient-to-b from-emerald-500/20 to-emerald-600/10 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:border-emerald-300/50"
                : "cursor-not-allowed border-white/8 bg-white/[0.03] text-white/20",
            )}
            aria-label={`Increase bet by ${step}`}
          >
            <Plus size={22} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <div className="border-t border-white/[0.06] bg-black/10 px-3 pb-3 pt-2.5">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Quick select</p>
        <QuickAmountButtons
          amounts={quickAmounts}
          value={amount}
          disabled={disabled}
          compact
          variant="sheet"
          onSelect={selectQuick}
        />
      </div>
    </div>
  );
}
