"use client";

import clsx from "clsx";
import { InstantStageStatus } from "@/src/components/instant/InstantStageStatus";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import type { InstantPlayResponse } from "@/src/types/instant.types";

export const HORSES = [
  { name: "Thunder", multiplier: 2 },
  { name: "Blaze", multiplier: 3 },
  { name: "Comet", multiplier: 5 },
  { name: "Shadow", multiplier: 8 },
  { name: "Maverick", multiplier: 12 },
] as const;

interface HorseRacingStageProps {
  horse: number;
  onHorseChange: (horse: number) => void;
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
  disabled?: boolean;
}

export function HorseRacingStage({ horse, onHorseChange, isPlaying, result, disabled }: HorseRacingStageProps) {
  const revealed = Boolean(result && !isPlaying);
  const winner = typeof result?.outcome.winner === "number" ? result.outcome.winner : null;
  const phase = isPlaying ? "playing" : revealed ? "result" : "idle";
  const locked = disabled || isPlaying || revealed;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <InstantStageStatus
        phase={phase}
        idleText="Back a horse, then start the race."
        playingText="And they're off…"
        headline={revealed ? getInstantResultHeadline(result!) : undefined}
        detail={revealed ? getInstantResultDetail("horse-racing", result!) : undefined}
        won={result?.won}
      />

      <div className="flex w-full max-w-xs flex-col gap-1.5">
        {HORSES.map((entry, index) => {
          const isWinner = revealed && winner === index;
          const isPicked = horse === index;
          return (
            <button
              key={entry.name}
              type="button"
              disabled={locked}
              onClick={() => onHorseChange(index)}
              className={clsx(
                "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-bold transition-transform active:scale-[0.98]",
                isWinner
                  ? "bg-emerald-500 text-white ring-2 ring-emerald-300"
                  : isPicked
                    ? "bg-white text-slate-900 shadow-sm"
                    : "border border-white/25 bg-black/30 text-white hover:bg-black/40",
              )}
            >
              <span className="flex items-center gap-2">
                <span className="text-lg">🐎</span>
                {entry.name}
              </span>
              <span className="tabular-nums">{entry.multiplier}×</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
