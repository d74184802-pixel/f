"use client";

import clsx from "clsx";
import { InstantStageStatus } from "@/src/components/instant/InstantStageStatus";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import type { InstantPlayResponse } from "@/src/types/instant.types";

export type AndarBaharSide = "andar" | "bahar";

interface AndarBaharStageProps {
  side: AndarBaharSide;
  onSideChange: (side: AndarBaharSide) => void;
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
  disabled?: boolean;
}

const SIDES: { id: AndarBaharSide; label: string }[] = [
  { id: "andar", label: "Andar" },
  { id: "bahar", label: "Bahar" },
];

export function AndarBaharStage({ side, onSideChange, isPlaying, result, disabled }: AndarBaharStageProps) {
  const revealed = Boolean(result && !isPlaying);
  const joker = typeof result?.outcome.joker === "string" ? result.outcome.joker : null;
  const winningSide = typeof result?.outcome.winningSide === "string" ? result.outcome.winningSide : null;
  const phase = isPlaying ? "playing" : revealed ? "result" : "idle";
  const locked = disabled || isPlaying || revealed;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <InstantStageStatus
        phase={phase}
        idleText="Pick a side, then deal the joker."
        playingText="Dealing cards…"
        headline={revealed ? getInstantResultHeadline(result!) : undefined}
        detail={revealed ? getInstantResultDetail("andar-bahar", result!) : undefined}
        won={result?.won}
      />

      <div className="flex flex-col items-center gap-1">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-white/60">Joker</span>
        <div className="grid h-16 w-12 place-items-center rounded-lg border-2 border-white/30 bg-white text-2xl font-black text-slate-900 shadow-lg">
          {revealed && joker ? joker : "?"}
        </div>
      </div>

      <div className="grid w-full max-w-xs grid-cols-2 gap-2">
        {SIDES.map((option) => {
          const isWinner = revealed && winningSide === option.id;
          return (
            <button
              key={option.id}
              type="button"
              disabled={locked}
              onClick={() => onSideChange(option.id)}
              className={clsx(
                "rounded-xl py-3 text-sm font-black transition-transform active:scale-95",
                isWinner
                  ? "bg-emerald-500 text-white ring-2 ring-emerald-300"
                  : side === option.id
                    ? "bg-white text-slate-900 shadow-sm"
                    : "border border-white/25 bg-black/30 text-white hover:bg-black/40",
              )}
            >
              {option.label}
              <span className="block text-[10px] font-semibold opacity-70">1.96×</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
