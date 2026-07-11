"use client";

import clsx from "clsx";
import { InstantStageStatus } from "@/src/components/instant/InstantStageStatus";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import type { InstantPlayResponse } from "@/src/types/instant.types";

interface MonopolyStageProps {
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
}

export function MonopolyStage({ isPlaying, result }: MonopolyStageProps) {
  const isLoading = Boolean(isPlaying && !result);
  const revealed = Boolean(result && !isPlaying);
  const label = typeof result?.outcome.label === "string" ? result.outcome.label : null;
  const phase = isPlaying ? "playing" : revealed ? "result" : "idle";

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <InstantStageStatus
        phase={phase}
        idleText="Press Spin board to play."
        playingText={isLoading ? "Rolling the board…" : "Landing…"}
        headline={revealed ? getInstantResultHeadline(result!) : undefined}
        detail={revealed ? getInstantResultDetail("monopoly", result!) : undefined}
        won={result?.won}
      />

      <div className="relative h-40 w-40">
        <div
          className={clsx(
            "absolute inset-0 rounded-full border-4 border-white/25 shadow-[0_0_40px_rgba(167,139,250,0.3)]",
            isPlaying && "instant-wheel-spin",
          )}
          style={{
            background:
              "conic-gradient(from -30deg, #a78bfa, #7c3aed, #ef4444, #f59e0b, #22c55e, #3b82f6, #a78bfa)",
            animationPlayState: revealed ? "paused" : "running",
          }}
        />
        <div className="absolute inset-0 grid place-items-center">
          <div
            className={clsx(
              "grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full border-2 border-white/25 bg-slate-950/90 text-sm font-black text-white shadow-lg",
              revealed && "instant-pop-in",
            )}
          >
            {revealed && label ? label : isPlaying ? "…" : "🎩"}
          </div>
        </div>
      </div>

      <p className="text-xs font-medium text-white/80">
        {revealed && label ? `Landed on ${label}` : "Bigger multipliers, bigger risk."}
      </p>
    </div>
  );
}
