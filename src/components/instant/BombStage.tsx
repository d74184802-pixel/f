"use client";

import clsx from "clsx";
import { BOMB_TARGET_OPTIONS } from "@/src/config/bomb";
import {
  BombCashoutButton,
  BombGemIcon,
  BombTileFaceIcon,
  BombMineIcon,
  BombMultiplierRing,
  BombPlayButton,
  BombResetButton,
} from "@/src/components/instant/BombAnimatedIcons";
import type { BombPhase } from "@/src/hooks/useBombGame";
import { Gem, Loader2 } from "lucide-react";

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
  onTargetChange,
  onStart,
  onCashout,
  onReset,
  onPick,
}: BombStageProps) {
  const ended = phase === "ended";
  const active = phase === "active";
  const idle = phase === "idle";

  return (
    <div className="bomb-stage-grid grid h-full min-h-0 w-full grid-rows-[auto_auto_minmax(0,1fr)_auto] gap-[clamp(0.15rem,0.6dvh,0.35rem)]">
      {/* Row 1: multiplier */}
      <div className="flex shrink-0 justify-center">
        <BombMultiplierRing phase={phase} multiplier={multiplier} won={won} />
      </div>

      {/* Row 2: targets */}
      <div className="w-full shrink-0 overflow-x-auto scrollbar-none">
        <div className="mx-auto flex w-max max-w-full justify-center gap-[clamp(0.15rem,0.45dvh,0.3rem)] px-0.5">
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
                  "bomb-target-chip relative grid size-[clamp(1.35rem,4dvh,1.65rem)] shrink-0 place-items-center rounded-full border transition",
                  selected && idle && "bomb-target-pick border-emerald-400/90 bg-emerald-500/30",
                  !selected && idle && "border-white/20 bg-black/40",
                  !idle && reached && "border-emerald-400/70 bg-emerald-500/25",
                  !idle && !reached && selected && "border-amber-400/60 bg-amber-500/20",
                  !idle && !reached && !selected && "border-white/10 bg-white/5 opacity-35",
                  !idle && "cursor-default",
                )}
              >
                <Gem className={clsx("size-[clamp(0.5rem,1.4dvh,0.62rem)]", selected || reached ? "text-emerald-300" : "text-white/45")} />
                <span className="absolute -bottom-px text-[6px] font-black leading-none text-white/90">{value}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 3: board — fills remaining height */}
      <div
        className={clsx(
          "flex min-h-0 items-center justify-center overflow-hidden",
          bombTile !== null && ended && "bomb-board-shake",
        )}
      >
        <div className="bomb-board-hd relative flex h-full max-h-full w-full max-w-[min(100%,19rem)] flex-col rounded-2xl border border-white/10 bg-black/40 p-[clamp(0.2rem,0.8dvh,0.4rem)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_28px_rgba(0,0,0,0.5)]">
          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-red-500/6 via-transparent to-emerald-500/4" />
          <div className="relative grid min-h-0 flex-1 grid-cols-3 grid-rows-3 gap-[clamp(0.2rem,0.9dvh,0.45rem)]">
            {Array.from({ length: 9 }, (_, tile) => {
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
                    "bomb-tile-hd relative flex h-full min-h-0 w-full min-w-0 items-center justify-center rounded-xl border-2 p-1",
                    "transition-transform active:scale-[0.96] disabled:cursor-not-allowed",
                    isBombHit && "bomb-tile-explode border-red-400/80 bg-gradient-to-br from-red-600 to-red-950",
                    !isBombHit && showMine && "bomb-tile-pop border-red-500/70 bg-gradient-to-br from-red-900 to-black",
                    !isBombHit && showSafe && "bomb-tile-pop border-emerald-300/90 bg-gradient-to-br from-emerald-500 to-emerald-900 shadow-[0_0_16px_rgba(52,211,153,0.4)]",
                    !show && active && "border-white/20 bg-gradient-to-br from-zinc-800/90 to-black hover:border-emerald-400/40",
                    !show && !active && "border-white/10 bg-zinc-900/60",
                  )}
                >
                  {isBombHit ? <span className="bomb-burst pointer-events-none absolute inset-0 rounded-xl" /> : null}
                  <span className="relative flex h-[clamp(1.75rem,38%,2.75rem)] w-[clamp(1.75rem,38%,2.75rem)] items-center justify-center">
                    {showMine ? (
                      <BombMineIcon explode={isBombHit} className="h-full w-full" />
                    ) : showSafe ? (
                      <>
                        <BombGemIcon shine={!isUnconfirmed} className="h-[82%] w-[82%]" />
                        {isUnconfirmed ? (
                          <span className="absolute inset-0 grid place-items-center rounded-lg bg-black/35">
                            <Loader2 className="size-[clamp(0.85rem,2.4dvh,1.1rem)] animate-spin text-amber-200" />
                          </span>
                        ) : null}
                      </>
                    ) : (
                      <BombTileFaceIcon className="h-[58%] w-[58%]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 4: actions — never overlaps board */}
      <div className="flex shrink-0 items-center justify-center gap-4 py-[clamp(0.1rem,0.4dvh,0.25rem)]">
        {idle ? (
          <button
            type="button"
            disabled={!canStart || isStarting}
            aria-label="Start round"
            onClick={onStart}
            className={clsx(
              "grid size-[clamp(2.65rem,8.5dvh,3.35rem)] place-items-center rounded-full border-2 border-emerald-400/90 bg-gradient-to-b from-emerald-300 to-emerald-600 text-slate-950 shadow-[0_4px_20px_rgba(52,211,153,0.45)] active:scale-95 disabled:opacity-45",
              canStart && !isStarting && "bomb-play-pulse",
            )}
          >
            <BombPlayButton loading={isStarting} disabled={!canStart} />
          </button>
        ) : null}

        {active ? (
          <button
            type="button"
            disabled={isCashingOut}
            aria-label={`Cash out ${multiplier}x`}
            onClick={onCashout}
            className="bomb-cashout-ready relative grid size-[clamp(2.65rem,8.5dvh,3.35rem)] place-items-center rounded-full border-2 border-amber-200/90 bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 text-amber-950 shadow-[0_4px_18px_rgba(251,191,36,0.4)] active:scale-95 disabled:opacity-55"
          >
            <BombCashoutButton loading={isCashingOut} multiplier={multiplier} />
          </button>
        ) : null}

        {ended ? (
          <button
            type="button"
            aria-label="New round"
            onClick={onReset}
            className="grid size-[clamp(2.5rem,8dvh,3.15rem)] place-items-center rounded-full border border-white/25 bg-white/10 text-white active:scale-95"
          >
            <BombResetButton />
          </button>
        ) : null}
      </div>
    </div>
  );
}
