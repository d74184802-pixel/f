"use client";

import clsx from "clsx";
import { Wallet } from "lucide-react";
import {
  BetBottomSheet,
  BetBottomSheetConfirmButton,
  BetBottomSheetHeader,
} from "@/src/components/game/BetBottomSheet";
import { BetAmountStepper } from "@/src/components/game/BetAmountStepper";
import { RED_NUMBERS } from "@/src/components/instant/RouletteWheel";
import { MIN_BET_AMOUNT } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";

export type RouletteBet = "red" | "black" | "odd" | "even" | "low" | "high" | "number";

const OUTSIDE_BETS: { id: RouletteBet; label: string; className: string }[] = [
  { id: "low", label: "1-18", className: "bg-white/[0.06] text-white" },
  { id: "even", label: "EVEN", className: "bg-white/[0.06] text-white" },
  { id: "red", label: "RED", className: "bg-red-600 text-white" },
  { id: "black", label: "BLACK", className: "bg-slate-900 text-white" },
  { id: "odd", label: "ODD", className: "bg-white/[0.06] text-white" },
  { id: "high", label: "19-36", className: "bg-white/[0.06] text-white" },
];

export function rouletteBetLabel(bet: RouletteBet, number: number | null): string {
  if (bet === "number") return number !== null ? `Number ${number}` : "Number";
  const labels: Record<Exclude<RouletteBet, "number">, string> = {
    red: "Red",
    black: "Black",
    odd: "Odd",
    even: "Even",
    low: "1-18",
    high: "19-36",
  };
  return labels[bet];
}

function cellColor(value: number): string {
  if (value === 0) return "bg-emerald-600";
  return RED_NUMBERS.has(value) ? "bg-red-600" : "bg-slate-900";
}

interface RouletteBetModalProps {
  isOpen: boolean;
  bet: RouletteBet;
  number: number | null;
  amount: number;
  balance: number;
  isLoading?: boolean;
  onBetChange: (bet: RouletteBet) => void;
  onNumberChange: (value: number) => void;
  onAmountChange: (amount: number) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export function RouletteBetModal({
  isOpen,
  bet,
  number,
  amount,
  balance,
  isLoading = false,
  onBetChange,
  onNumberChange,
  onAmountChange,
  onClose,
  onConfirm,
}: RouletteBetModalProps) {
  const needsNumber = bet === "number" && number === null;
  const invalid = isLoading || needsNumber || amount > balance || amount < MIN_BET_AMOUNT;

  return (
    <BetBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      footer={
        <BetBottomSheetConfirmButton isLoading={isLoading} disabled={invalid} onClick={onConfirm}>
          Spin · {rouletteBetLabel(bet, number)} · {formatCurrency(amount)}
        </BetBottomSheetConfirmButton>
      }
    >
      <BetBottomSheetHeader
        eyebrow="European roulette"
        title="Place your bet"
        subtitle={
          <span className="inline-flex items-center gap-1.5">
            <Wallet size={12} className="text-emerald-400" />
            Balance {formatCurrency(balance)}
          </span>
        }
      />

      {/* Felt betting table */}
      <div className="rounded-2xl border border-emerald-400/15 bg-[radial-gradient(ellipse_at_top,#0d5638,#06301f)] p-2.5 shadow-inner">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => onNumberChange(0)}
            className={clsx(
              "grid w-8 shrink-0 place-items-center rounded-md bg-emerald-600 text-sm font-black text-white transition active:scale-95",
              bet === "number" && number === 0 && "ring-2 ring-amber-300",
            )}
          >
            0
          </button>

          <div className="grid flex-1 grid-cols-12 grid-rows-3 gap-0.5">
            {Array.from({ length: 3 }, (_, row) =>
              Array.from({ length: 12 }, (_, col) => {
                const value = col * 3 + (3 - row);
                const selected = bet === "number" && number === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onNumberChange(value)}
                    className={clsx(
                      "grid h-7 place-items-center rounded text-[11px] font-bold text-white transition active:scale-95",
                      cellColor(value),
                      selected && "ring-2 ring-amber-300",
                    )}
                  >
                    {value}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        <div className="mt-2 grid grid-cols-6 gap-1">
          {OUTSIDE_BETS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onBetChange(option.id)}
              className={clsx(
                "rounded-md py-2 text-[11px] font-black tracking-wide transition active:scale-95",
                option.className,
                bet === option.id && "ring-2 ring-amber-300",
              )}
            >
              {option.label}
              <span className="block text-[8px] font-semibold opacity-70">2×</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-center text-[10px] font-medium text-emerald-100/70">
          Tap a number for a straight-up bet · 36×
        </p>
      </div>

      <div className="mt-4">
        <BetAmountStepper
          amount={amount}
          balance={balance}
          disabled={isLoading}
          isOpen={isOpen}
          onChange={onAmountChange}
        />
      </div>
    </BetBottomSheet>
  );
}
