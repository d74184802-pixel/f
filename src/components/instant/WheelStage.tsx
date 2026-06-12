"use client";

import clsx from "clsx";
import { InstantStageStatus } from "@/src/components/instant/InstantStageStatus";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import type { InstantPlayResponse } from "@/src/types/instant.types";

interface WheelStageProps {
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
}

export function WheelStage({ isPlaying, result }: WheelStageProps) {
  const isLoading = Boolean(isPlaying && !result);
  const isAnimating = Boolean(isPlaying && result);
  const revealed = Boolean(result && !isPlaying);
  const segment = typeof result?.outcome.segment === "number" ? result.outcome.segment : null;
  const label = typeof result?.outcome.label === "string" ? result.outcome.label : null;
  const landRotation = segment !== null ? 1440 - segment * 45 : 0;

  const phase = isPlaying ? "playing" : revealed ? "result" : "idle";

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <InstantStageStatus
        phase={phase}
        idleText="Press Spin wheel to play."
        playingText={isLoading ? "Spinning up…" : "Slowing down…"}
        headline={result && !isPlaying ? getInstantResultHeadline(result) : undefined}
        detail={result && !isPlaying ? getInstantResultDetail("wheel", result) : undefined}
        won={result?.won}
      />

      <div className="relative h-44 w-44">
        <div className="absolute -top-4 left-1/2 z-20 -translate-x-1/2 text-xl text-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]">
          ▼
        </div>

        <div
          className={clsx(
            "absolute inset-0 rounded-full border-4 border-white/30 shadow-[0_0_40px_rgba(251,191,36,0.25)]",
            isPlaying && "instant-wheel-spin",
            revealed && result?.won && "ring-4 ring-emerald-400/50",
            revealed && result && !result.won && "ring-4 ring-red-400/40",
          )}
          style={{
            background:
              "conic-gradient(from -22deg, #ef4444, #f97316, #eab308, #22c55e, #14b8a6, #3b82f6, #8b5cf6, #ec4899, #ef4444)",
            animationPlayState: revealed ? "paused" : "running",
            transform: revealed && segment !== null ? `rotate(${landRotation}deg)` : undefined,
            transition: revealed ? "transform 0.4s ease-out" : undefined,
          }}
        />

        <div className="absolute inset-0 grid place-items-center">
          <div
            className={clsx(
              "grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full border-2 border-white/25 bg-slate-950/90 text-sm font-black text-white shadow-lg",
              revealed && "instant-pop-in",
            )}
          >
            {revealed && label ? label : isPlaying ? "…" : "SPIN"}
          </div>
        </div>
      </div>

      {revealed && label ? (
        <p className="instant-pop-in text-sm font-bold text-amber-200">Stopped on {label}</p>
      ) : (
        <p className="text-xs font-medium text-white/80">Watch the pointer at the top.</p>
      )}
    </div>
  );
}
