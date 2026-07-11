"use client";

import clsx from "clsx";
import { InstantStageStatus } from "@/src/components/instant/InstantStageStatus";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import type { InstantPlayResponse } from "@/src/types/instant.types";

export type TeenPattiSide = "player" | "dealer";

interface TeenPattiStageProps {
  bet: TeenPattiSide;
  onBetChange: (bet: TeenPattiSide) => void;
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
  disabled?: boolean;
}

function Hand({ label, cards, highlight }: { label: string; cards: string[]; highlight?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span
        className={clsx(
          "text-[10px] font-semibold uppercase tracking-wide",
          highlight ? "text-emerald-300" : "text-white/60",
        )}
      >
        {label}
      </span>
      <div className="flex gap-1">
        {(cards.length ? cards : ["?", "?", "?"]).map((card, index) => (
          <div
            key={index}
            className={clsx(
              "grid h-14 w-9 place-items-center rounded-md border text-sm font-black shadow",
              highlight ? "border-emerald-300 bg-white text-slate-900" : "border-white/25 bg-white/90 text-slate-800",
            )}
          >
            {card}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeenPattiStage({ bet, onBetChange, isPlaying, result, disabled }: TeenPattiStageProps) {
  const revealed = Boolean(result && !isPlaying);
  const winner = typeof result?.outcome.winner === "string" ? result.outcome.winner : null;
  const playerCards = Array.isArray(result?.outcome.playerCards) ? (result!.outcome.playerCards as string[]) : [];
  const dealerCards = Array.isArray(result?.outcome.dealerCards) ? (result!.outcome.dealerCards as string[]) : [];
  const phase = isPlaying ? "playing" : revealed ? "result" : "idle";
  const locked = disabled || isPlaying || revealed;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <InstantStageStatus
        phase={phase}
        idleText="Back Player or Dealer, then deal."
        playingText="Dealing hands…"
        headline={revealed ? getInstantResultHeadline(result!) : undefined}
        detail={revealed ? getInstantResultDetail("teen-patti", result!) : undefined}
        won={result?.won}
      />

      <div className="flex items-center gap-4">
        <Hand label="Player" cards={revealed ? playerCards : []} highlight={winner === "player"} />
        <span className="text-xs font-black text-white/50">VS</span>
        <Hand label="Dealer" cards={revealed ? dealerCards : []} highlight={winner === "dealer"} />
      </div>

      <div className="grid w-full max-w-xs grid-cols-2 gap-2">
        {(["player", "dealer"] as const).map((option) => (
          <button
            key={option}
            type="button"
            disabled={locked}
            onClick={() => onBetChange(option)}
            className={clsx(
              "rounded-xl py-2.5 text-sm font-black capitalize transition-transform active:scale-95",
              bet === option
                ? "bg-white text-slate-900 shadow-sm"
                : "border border-white/25 bg-black/30 text-white hover:bg-black/40",
            )}
          >
            {option}
            <span className="block text-[10px] font-semibold opacity-70">1.96×</span>
          </button>
        ))}
      </div>
    </div>
  );
}
