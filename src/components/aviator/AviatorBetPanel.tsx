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
      className="flex w-full flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1b1c24] shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
      aria-label="Aviator bet panel"
    >
      <div className="flex gap-0.5 p-1">
        {(["bet", "auto"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => handleTab(key)}
            disabled={disabled || locked}
            className={clsx(
              "flex-1 rounded-lg py-1.5 text-[10px] font-bold uppercase tracking-wide transition",
              tab === key
                ? "bg-[#2a2b35] text-white"
                : "bg-transparent text-white/35 hover:text-white/60",
            )}
          >
            {key}
          </button>
        ))}
      </div>

      <div className="flex gap-2 px-2 pb-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {activeBet ? (
            <div className="rounded-lg bg-black/25 px-2 py-1.5 text-[10px]">
              <p className="font-semibold text-white/70">
                {formatCurrency(activeBet.amount)}
                {activeBet.autoCashOut ? ` · ${formatMultiplier(activeBet.autoCashOut)}` : ""}
              </p>
              {activeBet.status === "cashed_out" && (
                <p className="mt-0.5 font-bold text-emerald-400">
                  +{formatCurrency(activeBet.payout ?? 0)}
                </p>
              )}
              {activeBet.status === "lost" && <p className="mt-0.5 font-bold text-red-400">Lost</p>}
            </div>
          ) : tab === "bet" ? (
            <>
              <div className="flex items-center rounded-lg bg-[#101118]">
                <button
                  type="button"
                  disabled={disabled || !canBet}
                  onClick={() => adjustAmount(-10)}
                  className="grid h-9 w-8 shrink-0 place-items-center text-white/40 hover:text-white disabled:opacity-30"
                  aria-label="Decrease bet"
                >
                  <Minus size={14} />
                </button>
                <input
                  type="number"
                  min={AVIATOR_MIN_BET}
                  max={AVIATOR_MAX_BET}
                  value={amount}
                  disabled={disabled || !canBet}
                  onChange={(e) => onAmountChange(Number(e.target.value) || AVIATOR_MIN_BET)}
                  className="min-w-0 flex-1 bg-transparent text-center text-base font-bold tabular-nums text-white outline-none"
                />
                <button
                  type="button"
                  disabled={disabled || !canBet}
                  onClick={() => adjustAmount(10)}
                  className="grid h-9 w-8 shrink-0 place-items-center text-white/40 hover:text-white disabled:opacity-30"
                  aria-label="Increase bet"
                >
                  <Plus size={14} />
                </button>
              </div>
              <div className="grid grid-cols-5 gap-0.5">
                {AVIATOR_QUICK_AMOUNTS.map((quick) => (
                  <button
                    key={quick}
                    type="button"
                    disabled={disabled || !canBet}
                    onClick={() => onAmountChange(quick)}
                    className={clsx(
                      "rounded py-1 text-[9px] font-bold transition",
                      amount === quick
                        ? "bg-white/12 text-white"
                        : "bg-white/[0.05] text-white/45 hover:bg-white/10",
                    )}
                  >
                    {quick >= 1000 ? `${quick / 1000}k` : quick}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center rounded-lg bg-[#101118]">
                <button
                  type="button"
                  disabled={disabled || !canBet}
                  onClick={() => {
                    const v = Math.max(AVIATOR_MIN_AUTO_CASHOUT, (Number.parseFloat(autoCashOut) || 2) - 0.1);
                    onAutoChange(v.toFixed(2));
                  }}
                  className="grid h-9 w-8 place-items-center text-white/40 disabled:opacity-30"
                >
                  <Minus size={14} />
                </button>
                <input
                  type="number"
                  step="0.01"
                  min={AVIATOR_MIN_AUTO_CASHOUT}
                  max={AVIATOR_MAX_AUTO_CASHOUT}
                  value={autoCashOut}
                  disabled={disabled || !canBet}
                  onChange={(e) => onAutoChange(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-center text-base font-bold tabular-nums text-white outline-none"
                />
                <span className="pr-1.5 text-xs font-bold text-white/35">x</span>
                <button
                  type="button"
                  disabled={disabled || !canBet}
                  onClick={() => {
                    const v = Math.min(AVIATOR_MAX_AUTO_CASHOUT, (Number.parseFloat(autoCashOut) || 2) + 0.1);
                    onAutoChange(v.toFixed(2));
                  }}
                  className="grid h-9 w-8 place-items-center text-white/40 disabled:opacity-30"
                >
                  <Plus size={14} />
                </button>
              </div>
              <div className="flex items-center rounded-lg bg-[#101118] px-2 py-1">
                <span className="text-[9px] text-white/35">Bet</span>
                <input
                  type="number"
                  min={AVIATOR_MIN_BET}
                  max={AVIATOR_MAX_BET}
                  value={amount}
                  disabled={disabled || !canBet}
                  onChange={(e) => onAmountChange(Number(e.target.value) || AVIATOR_MIN_BET)}
                  className="ml-1 min-w-0 flex-1 bg-transparent text-right text-xs font-bold text-white outline-none"
                />
              </div>
            </>
          )}
        </div>

        <div className="flex w-[38%] min-w-[7.5rem] max-w-[10rem] shrink-0 flex-col justify-end">
          {canCashOut ? (
            <button
              type="button"
              disabled={disabled}
              onClick={onCashOut}
              className="flex min-h-[4.5rem] w-full flex-col items-center justify-center rounded-xl bg-[#e69308] px-2 py-2 text-center shadow-[0_3px_0_#b45309] transition active:translate-y-px active:shadow-none disabled:opacity-50"
            >
              {isCashingOut ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span className="text-[11px] font-black uppercase text-white">Cash out</span>
                  <span className="text-sm font-black tabular-nums text-white">
                    {formatCurrency(potentialWin)}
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
                "flex min-h-[4.5rem] w-full flex-col items-center justify-center rounded-xl px-2 py-2 text-center transition active:translate-y-px disabled:opacity-45",
                canBet
                  ? "bg-[#28a909] text-white shadow-[0_3px_0_#1d7a06]"
                  : "bg-[#2a2b35] text-white/35 shadow-none",
              )}
            >
              {isPlacing ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span className="text-xs font-black uppercase">
                    {activeBet ? (settled ? "Waiting" : "Bet placed") : "Bet"}
                  </span>
                  {canBet && (
                    <span className="mt-0.5 text-[10px] font-semibold text-white/90">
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
