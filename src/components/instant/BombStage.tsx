"use client";

import clsx from "clsx";
import { BOMB_TARGET_OPTIONS, bombMultiplierForSafePicks } from "@/src/config/bomb";
import { BlackBombIcon } from "@/src/components/instant/BlackBombIcon";
import { BombGemIcon, BombMineIcon } from "@/src/components/instant/BombAnimatedIcons";
import type { BombPhase } from "@/src/hooks/useBombGame";
import { Loader2, Minus, Plus } from "lucide-react";
import { MIN_BET_AMOUNT } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";

const TILE_COUNT = 9;
const MINE_COUNT = 1;

interface BombStageProps {
  phase: BombPhase;
  picks: number[];
  safePicks: number[];
  multiplier: number;
  targetMultiplier: number;
  mines: number[] | null;
  won: boolean | null;
  unconfirmedTiles?: number[];
  bombTile: number | null;
  isStarting?: boolean;
  isCashingOut?: boolean;
  canStart?: boolean;
  amount: number;
  balance: number;
  onAmountChange: (amount: number) => void;
  onTargetChange: (target: number) => void;
  onStart: () => void;
  onCashout: () => void;
  onReset: () => void;
  onPick: (tile: number) => void;
}

export function BombStage({
  phase,
  picks,
  safePicks,
  multiplier,
  targetMultiplier,
  mines,
  won,
  unconfirmedTiles = [],
  bombTile,
  isStarting,
  isCashingOut,
  canStart,
  amount,
  balance,
  onAmountChange,
  onTargetChange,
  onStart,
  onCashout,
  onReset,
  onPick,
}: BombStageProps) {
  const ended = phase === "ended";
  const active = phase === "active";
  const idle = phase === "idle";

  const remainingTiles = TILE_COUNT - picks.length;
  const riskPercent = remainingTiles > 0 ? (MINE_COUNT / remainingTiles) * 100 : 0;
  const displayMultiplier = active || ended ? multiplier : 0;
  const nextMultiplier = bombMultiplierForSafePicks(safePicks.length + 1);
  const possiblePayout = amount * (active ? nextMultiplier : ended ? multiplier : bombMultiplierForSafePicks(1));

  const mineCount = mines ? mines.length : MINE_COUNT;

  const adjustAmount = (delta: number) => {
    const next = Math.max(MIN_BET_AMOUNT, Math.min(balance, amount + delta));
    onAmountChange(next);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-1 py-2">
      {/* Logo header */}
      <div className="flex flex-col items-center gap-0.5 pt-1">
        <div className="relative">
          <span className="absolute inset-0 -m-2 rounded-full bg-gradient-to-b from-orange-500/40 via-red-500/20 to-transparent blur-lg" aria-hidden />
          <BlackBombIcon pulse className="relative h-12 w-12" />
        </div>
        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-white/60">1 Tap</p>
        <h2 className="bomb-logo-text text-2xl font-black uppercase italic tracking-wider text-amber-300 drop-shadow-[0_2px_8px_rgba(251,146,60,0.55)]">
          Bomb
        </h2>
      </div>

      {/* Risk / Mines stats */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-semibold text-white/50">
          Risk <span className="text-sm font-black text-white">{riskPercent.toFixed(2)}%</span>
        </p>
        <p className="flex items-center gap-1 text-xs font-semibold text-white/50">
          Mines <span className="text-sm font-black text-white">{mineCount}</span>
          <BlackBombIcon className="h-3.5 w-3.5" />
        </p>
      </div>

      {/* Tile grid */}
      <div
        className={clsx(
          "mx-auto w-full max-w-[clamp(15rem,80vw,21rem)]",
          bombTile !== null && ended && "bomb-board-shake",
        )}
      >
        <div className="grid aspect-square w-full grid-cols-3 grid-rows-3 gap-2.5">
          {Array.from({ length: TILE_COUNT }, (_, tile) => {
            const picked = picks.includes(tile);
            const isBombHit = bombTile === tile;
            const isMine = mines?.includes(tile);
            const isSafe = safePicks.includes(tile);
            const show = ended ? true : picked;
            const showMine = (show && isMine) || isBombHit;
            const showSafe = show && isSafe && !isBombHit;
            const isUnconfirmed = unconfirmedTiles.includes(tile);

            return (
              <button
                key={tile}
                type="button"
                disabled={!active || picked}
                aria-label={`Tile ${tile + 1}`}
                onClick={() => onPick(tile)}
                className={clsx(
                  "bomb-tile-mines relative flex items-center justify-center rounded-2xl border transition-transform active:scale-[0.95] disabled:cursor-not-allowed",
                  isBombHit && "bomb-tile-explode border-red-400/80 bg-gradient-to-br from-red-600 to-red-950",
                  !isBombHit && showMine && "bomb-tile-pop border-red-500/60 bg-gradient-to-br from-red-900 to-black",
                  !isBombHit && showSafe && "bomb-tile-pop border-emerald-300/80 bg-gradient-to-br from-emerald-500 to-emerald-900 shadow-[0_0_18px_rgba(52,211,153,0.4)]",
                  !show && "border-white/[0.07] bg-gradient-to-b from-[#33363f] to-[#23252c] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_5px_12px_rgba(0,0,0,0.45)]",
                  !show && active && "hover:border-amber-400/40",
                )}
              >
                {isBombHit ? <span className="bomb-burst pointer-events-none absolute inset-0 rounded-2xl" /> : null}
                <span className="relative flex h-[46%] w-[46%] items-center justify-center">
                  {showMine ? (
                    <BombMineIcon explode={isBombHit} className="h-full w-full" />
                  ) : showSafe ? (
                    <>
                      <BombGemIcon shine={!isUnconfirmed} className="h-[85%] w-[85%]" />
                      {isUnconfirmed ? (
                        <span className="absolute inset-0 grid place-items-center rounded-lg bg-black/35">
                          <Loader2 className="h-4 w-4 animate-spin text-amber-200" />
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <span className="bomb-question select-none text-[clamp(1.5rem,7vw,2.1rem)] font-black leading-none text-transparent">
                      ?
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Multiplier / payout readout */}
      <div className="space-y-0.5 text-center">
        <p className="text-sm font-bold text-white/55">
          Multiplier{" "}
          <span className={clsx("font-black", displayMultiplier > 0 ? "text-amber-400" : "text-white/70")}>
            X{(active ? nextMultiplier : displayMultiplier || bombMultiplierForSafePicks(1)).toFixed(2)}
          </span>
        </p>
        <p className="text-sm font-bold text-white/55">
          Possible Payout <span className="font-black text-white">{formatCurrency(possiblePayout)}</span>
        </p>
        {ended ? (
          <p className={clsx("pt-0.5 text-sm font-black", won ? "text-emerald-400" : "text-red-400")}>
            {won ? `You won at ${multiplier}×!` : "Boom! Better luck next time."}
          </p>
        ) : null}
      </div>

      {/* Target multiplier chips */}
      <div className="w-full overflow-x-auto scrollbar-none">
        <div className="mx-auto flex w-max max-w-full items-center justify-center gap-1.5 px-1">
          <span className="pr-1 text-[10px] font-bold uppercase tracking-wide text-white/40">Target</span>
          {BOMB_TARGET_OPTIONS.map((value) => {
            const selected = targetMultiplier === value;
            const reached = active && multiplier >= value;
            return (
              <button
                key={value}
                type="button"
                disabled={!idle}
                aria-label={`Target ${value}x`}
                onClick={() => onTargetChange(value)}
                className={clsx(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-xl border text-[11px] font-black tabular-nums transition",
                  selected && idle && "bomb-target-pick border-amber-400/80 bg-amber-500/25 text-amber-300",
                  !selected && idle && "border-white/[0.08] bg-[#2a2c33] text-white/55",
                  !idle && reached && "border-emerald-400/60 bg-emerald-500/20 text-emerald-300",
                  !idle && !reached && selected && "border-amber-400/50 bg-amber-500/15 text-amber-300/80",
                  !idle && !reached && !selected && "border-white/[0.05] bg-white/[0.03] text-white/25",
                  !idle && "cursor-default",
                )}
              >
                {value}×
              </button>
            );
          })}
        </div>
      </div>

      {/* Bet amount stepper */}
      <div className="flex items-center gap-2 rounded-2xl bg-black/45 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        <button
          type="button"
          disabled={!idle}
          onClick={() => onAmountChange(MIN_BET_AMOUNT)}
          className="rounded-xl bg-[#33363f] px-3 py-2.5 text-xs font-black text-white/80 shadow-[0_3px_0_rgba(0,0,0,0.4)] transition active:translate-y-px active:shadow-none disabled:opacity-40"
        >
          min
        </button>
        <button
          type="button"
          disabled={!idle}
          onClick={() => adjustAmount(-10)}
          aria-label="Decrease bet"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#33363f] text-white/80 shadow-[0_3px_0_rgba(0,0,0,0.4)] transition active:translate-y-px active:shadow-none disabled:opacity-40"
        >
          <Minus size={16} />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <p className="text-[10px] font-bold text-white/45">
            Bet Amount <span aria-hidden>ⓘ</span>
          </p>
          <p className="text-base font-black tabular-nums text-white">{formatCurrency(amount)}</p>
        </div>
        <button
          type="button"
          disabled={!idle}
          onClick={() => adjustAmount(10)}
          aria-label="Increase bet"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#33363f] text-white/80 shadow-[0_3px_0_rgba(0,0,0,0.4)] transition active:translate-y-px active:shadow-none disabled:opacity-40"
        >
          <Plus size={16} />
        </button>
        <button
          type="button"
          disabled={!idle}
          onClick={() => onAmountChange(Math.max(MIN_BET_AMOUNT, Math.floor(balance)))}
          className="rounded-xl bg-[#33363f] px-3 py-2.5 text-xs font-black text-white/80 shadow-[0_3px_0_rgba(0,0,0,0.4)] transition active:translate-y-px active:shadow-none disabled:opacity-40"
        >
          max
        </button>
      </div>

      {/* Primary action */}
      {idle ? (
        <button
          type="button"
          disabled={!canStart || isStarting}
          onClick={onStart}
          className="group relative w-full rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#3a3d47] to-[#2a2c33] py-4 text-base font-black uppercase tracking-[0.18em] text-white shadow-[0_5px_0_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] transition active:translate-y-px active:shadow-[0_2px_0_rgba(0,0,0,0.45)] disabled:opacity-45"
        >
          {isStarting ? (
            <Loader2 className="mx-auto h-5 w-5 animate-spin" />
          ) : (
            <>
              Start Game
              <span className="absolute bottom-2 left-1/2 h-0.5 w-10 -translate-x-1/2 rounded-full bg-sky-400" aria-hidden />
            </>
          )}
        </button>
      ) : null}

      {active ? (
        <button
          type="button"
          disabled={isCashingOut}
          onClick={onCashout}
          className="bomb-cashout-ready w-full rounded-2xl border border-amber-200/80 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 py-4 text-base font-black uppercase tracking-[0.18em] text-amber-950 shadow-[0_5px_0_rgba(146,64,14,0.7),inset_0_1px_0_rgba(255,255,255,0.35)] transition active:translate-y-px active:shadow-[0_2px_0_rgba(146,64,14,0.7)] disabled:opacity-55"
        >
          {isCashingOut ? (
            <Loader2 className="mx-auto h-5 w-5 animate-spin" />
          ) : multiplier > 0 ? (
            `Cash Out · ${formatCurrency(amount * multiplier)}`
          ) : (
            "Pick a tile…"
          )}
        </button>
      ) : null}

      {ended ? (
        <button
          type="button"
          onClick={onReset}
          className="w-full rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#3a3d47] to-[#2a2c33] py-4 text-base font-black uppercase tracking-[0.18em] text-white shadow-[0_5px_0_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] transition active:translate-y-px active:shadow-[0_2px_0_rgba(0,0,0,0.45)]"
        >
          New Round
        </button>
      ) : null}
    </div>
  );
}
