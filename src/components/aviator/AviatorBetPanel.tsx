"use client";

import { useState } from "react";
import clsx from "clsx";
import { Minus, Plus } from "lucide-react";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { formatMultiplier } from "@/src/utils/aviatorMath";
import {
  AVIATOR_MAX_AUTO_CASHOUT,
  AVIATOR_MAX_BET,
  AVIATOR_MIN_AUTO_CASHOUT,
  AVIATOR_MIN_BET,
  AVIATOR_QUICK_AMOUNTS,
} from "@/src/utils/aviator.constants";
import type { AviatorBet, AviatorBetSlot, AviatorPhase } from "@/src/types/aviator.types";

type PanelTab = "bet" | "auto";

interface AviatorBetPanelProps {
  slot: AviatorBetSlot;
  phase: AviatorPhase;
  amount: number;
  autoCashOut: string;
  autoEnabled: boolean;
  activeBet: AviatorBet | null;
  displayMultiplier: number;
  disabled?: boolean;
  isPlacing?: boolean;
  isCashingOut?: boolean;
  onAmountChange: (amount: number) => void;
  onAutoChange: (value: string) => void;
  onAutoEnabledChange: (enabled: boolean) => void;
  onPlace: () => void;
  onCashOut: () => void;
}

export function AviatorBetPanel({
  slot,
  phase,
  amount,
  autoCashOut,
  autoEnabled,
  activeBet,
  displayMultiplier,
  disabled,
  isPlacing,
  isCashingOut,
  onAmountChange,
  onAutoChange,
  onAutoEnabledChange,
  onPlace,
  onCashOut,
}: AviatorBetPanelProps) {
  const [tab, setTab] = useState<PanelTab>(autoEnabled ? "auto" : "bet");

  const canBet = phase === "betting" && !activeBet;
  const canCashOut =
    phase === "flying" &&
    activeBet &&
    (activeBet.status === "active" || activeBet.status === "pending");

  const settled = activeBet?.status === "cashed_out" || activeBet?.status === "lost";
  const locked = Boolean(activeBet) && !canCashOut;

  const adjustAmount = (delta: number) => {
    const next = Math.round((amount + delta) * 100) / 100;
    onAmountChange(Math.min(AVIATOR_MAX_BET, Math.max(AVIATOR_MIN_BET, next)));
  };

  const handleTab = (next: PanelTab) => {
    setTab(next);
    onAutoEnabledChange(next === "auto");
  };

  const potentialWin = Math.floor(amount * displayMultiplier);

  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#1f1f26] to-[#141418] shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
      aria-label={`Aviator bet panel ${slot}`}
    >
      <div className="flex border-b border-white/[0.06] p-1">
        {(["bet", "auto"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => handleTab(key)}
            disabled={disabled || locked}
            className={clsx(
              "flex-1 rounded-xl py-2.5 text-xs font-bold uppercase tracking-wide transition",
              tab === key
                ? "bg-white/[0.1] text-white shadow-inner"
                : "bg-transparent text-white/40 hover:text-white/70",
            )}
          >
            {key === "bet" ? "Bet" : "Auto"}
          </button>
        ))}
      </div>

      <div className="flex gap-2.5 p-2.5">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {activeBet ? (
            <div className="rounded-lg bg-black/30 px-2.5 py-2 text-xs">
              <p className="font-semibold text-white/80">
                Stake {formatCurrency(activeBet.amount)}
                {activeBet.autoCashOut ? ` · Auto ${formatMultiplier(activeBet.autoCashOut)}` : ""}
              </p>
              {activeBet.status === "cashed_out" && (
                <p className="mt-1 font-bold text-emerald-400">
                  +{formatCurrency(activeBet.payout ?? 0)} @ {formatMultiplier(activeBet.cashOutMultiplier ?? 1)}
                </p>
              )}
              {activeBet.status === "lost" && <p className="mt-1 font-bold text-red-400">Lost</p>}
              {canCashOut && (
                <p className="mt-1 text-white/45">Cash out before crash</p>
              )}
            </div>
          ) : tab === "bet" ? (
            <>
              <div className="flex items-center rounded-xl border border-white/[0.08] bg-[#0d0d11]">
                <button
                  type="button"
                  disabled={disabled || !canBet}
                  onClick={() => adjustAmount(-10)}
                  className="grid h-11 w-10 shrink-0 place-items-center text-white/50 hover:bg-white/[0.04] hover:text-white disabled:opacity-30"
                  aria-label="Decrease bet"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="number"
                  min={AVIATOR_MIN_BET}
                  max={AVIATOR_MAX_BET}
                  value={amount}
                  disabled={disabled || !canBet}
                  onChange={(e) => onAmountChange(Number(e.target.value) || AVIATOR_MIN_BET)}
                  className="min-w-0 flex-1 bg-transparent text-center text-lg font-bold tabular-nums text-white outline-none"
                />
                <button
                  type="button"
                  disabled={disabled || !canBet}
                  onClick={() => adjustAmount(10)}
                  className="grid h-11 w-10 shrink-0 place-items-center text-white/50 hover:bg-white/[0.04] hover:text-white disabled:opacity-30"
                  aria-label="Increase bet"
                >
                  <Plus size={16} />
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {AVIATOR_QUICK_AMOUNTS.map((quick) => (
                  <button
                    key={quick}
                    type="button"
                    disabled={disabled || !canBet}
                    onClick={() => onAmountChange(quick)}
                    className={clsx(
                      "rounded-md py-1.5 text-[11px] font-bold transition",
                      amount === quick
                        ? "bg-white/15 text-white"
                        : "bg-white/[0.06] text-white/55 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    {quick >= 1000 ? `${quick / 1000}k` : quick}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <label className="text-[10px] font-semibold uppercase tracking-wide text-white/40">
                Auto cash-out at
              </label>
              <div className="flex items-center rounded-xl border border-white/[0.08] bg-[#0d0d11]">
                <button
                  type="button"
                  disabled={disabled || !canBet}
                  onClick={() => {
                    const v = Math.max(AVIATOR_MIN_AUTO_CASHOUT, (Number.parseFloat(autoCashOut) || 2) - 0.1);
                    onAutoChange(v.toFixed(2));
                  }}
                  className="grid h-11 w-10 place-items-center text-white/50 hover:text-white disabled:opacity-30"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="number"
                  step="0.01"
                  min={AVIATOR_MIN_AUTO_CASHOUT}
                  max={AVIATOR_MAX_AUTO_CASHOUT}
                  value={autoCashOut}
                  disabled={disabled || !canBet}
                  onChange={(e) => onAutoChange(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-center text-lg font-bold tabular-nums text-white outline-none"
                />
                <span className="pr-2 text-sm font-bold text-white/40">x</span>
                <button
                  type="button"
                  disabled={disabled || !canBet}
                  onClick={() => {
                    const v = Math.min(AVIATOR_MAX_AUTO_CASHOUT, (Number.parseFloat(autoCashOut) || 2) + 0.1);
                    onAutoChange(v.toFixed(2));
                  }}
                  className="grid h-11 w-10 place-items-center text-white/50 hover:text-white disabled:opacity-30"
                >
                  <Plus size={16} />
                </button>
              </div>
              <div className="flex items-center rounded-lg border border-white/[0.08] bg-[#101014] px-2 py-1.5">
                <span className="text-[10px] text-white/40">Bet</span>
                <input
                  type="number"
                  min={AVIATOR_MIN_BET}
                  max={AVIATOR_MAX_BET}
                  value={amount}
                  disabled={disabled || !canBet}
                  onChange={(e) => onAmountChange(Number(e.target.value) || AVIATOR_MIN_BET)}
                  className="ml-2 min-w-0 flex-1 bg-transparent text-right text-sm font-bold text-white outline-none"
                />
              </div>
            </>
          )}
        </div>

        <div className="flex w-[34%] min-w-[6.75rem] max-w-[8.75rem] shrink-0 flex-col justify-end">
          {canCashOut ? (
            <button
              type="button"
              disabled={disabled}
              onClick={onCashOut}
              className="flex min-h-[4.25rem] w-full flex-col items-center justify-center rounded-xl bg-gradient-to-b from-amber-400 to-orange-500 px-1.5 py-2 text-center shadow-[0_4px_20px_rgba(251,146,60,0.35)] transition active:scale-[0.98] disabled:opacity-50"
            >
              {isCashingOut ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span className="text-sm font-black uppercase text-white">Cash out</span>
                  <span className="mt-1 text-lg font-black tabular-nums text-white">
                    {formatCurrency(potentialWin)}
                  </span>
                  <span className="text-[10px] font-semibold text-white/80">
                    @ {formatMultiplier(displayMultiplier)}
                  </span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              disabled={disabled || !canBet || settled}
              onClick={onPlace}
              className={clsx(
                "flex min-h-[4.25rem] w-full flex-col items-center justify-center rounded-xl px-1.5 py-2 text-center transition active:scale-[0.98] disabled:opacity-45",
                canBet
                  ? "bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-[0_4px_20px_rgba(16,185,129,0.35)]"
                  : "bg-[#2a2a32] text-white/40",
              )}
            >
              {isPlacing ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span className="text-base font-black uppercase text-white">
                    {activeBet ? (settled ? "Next round" : "Locked") : "Bet"}
                  </span>
                  {canBet && (
                    <span className="mt-1 text-[10px] font-semibold text-white/85">
                      {formatCurrency(amount)}
                    </span>
                  )}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
