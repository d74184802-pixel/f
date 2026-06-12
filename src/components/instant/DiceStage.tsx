"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { DiceFace } from "@/src/components/instant/DiceFace";
import { InstantStageStatus } from "@/src/components/instant/InstantStageStatus";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import type { InstantPlayResponse } from "@/src/types/instant.types";

type DiceMode = "low" | "high" | "exact";

interface DiceStageProps {
  mode: DiceMode;
  value: number | null;
  onModeChange: (mode: DiceMode) => void;
  onValueChange: (value: number) => void;
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
  disabled?: boolean;
}

export function DiceStage({
  mode,
  value,
  onModeChange,
  onValueChange,
  isPlaying,
  result,
  disabled,
}: DiceStageProps) {
  const isLoading = Boolean(isPlaying && !result);
  const isAnimating = Boolean(isPlaying && result);
  const revealed = Boolean(result && !isPlaying);
  const finalRoll = typeof result?.outcome.roll === "number" ? result.outcome.roll : null;
  const [displayRoll, setDisplayRoll] = useState<number | "?">("?");

  const phase = isPlaying ? "playing" : revealed ? "result" : "idle";

  useEffect(() => {
    if (isLoading) {
      setDisplayRoll("?");
      const interval = window.setInterval(() => {
        setDisplayRoll(Math.floor(Math.random() * 6) + 1);
      }, 80);
      return () => window.clearInterval(interval);
    }

    if (isAnimating && finalRoll) {
      const flicker = window.setInterval(() => {
        setDisplayRoll(Math.floor(Math.random() * 6) + 1);
      }, 70);
      const settle = window.setTimeout(() => {
        window.clearInterval(flicker);
        setDisplayRoll(finalRoll);
      }, 700);
      return () => {
        window.clearInterval(flicker);
        window.clearTimeout(settle);
      };
    }

    setDisplayRoll(finalRoll ?? "?");
  }, [isLoading, isAnimating, finalRoll]);

  const betLabel =
    mode === "exact" && value ? `Exact ${value}` : mode === "low" ? "Low 1–3" : "High 4–6";

  const diceAnimate = isLoading ? "shake" : isAnimating ? "land" : revealed ? "land" : null;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <InstantStageStatus
        phase={phase}
        idleText={`Pick ${mode === "exact" ? "a number" : "Low or High"}, then roll.`}
        playingText={isLoading ? "Rolling dice…" : "Settling…"}
        headline={result && !isPlaying ? getInstantResultHeadline(result) : undefined}
        detail={result && !isPlaying ? getInstantResultDetail("dice", result) : undefined}
        won={result?.won}
      />

      <div
        className={clsx(
          "rounded-3xl p-2",
          revealed && result?.won && "bg-emerald-500/20 ring-2 ring-emerald-400/50",
          revealed && result && !result.won && "bg-red-500/15 ring-2 ring-red-400/40",
        )}
      >
        <DiceFace value={displayRoll} animate={diceAnimate} />
      </div>

      <p className="text-xs font-medium text-white/80">
        Your bet: <span className="font-bold text-white">{betLabel}</span>
        {revealed && finalRoll ? (
          <>
            {" "}
            · Rolled <span className="font-bold text-amber-200">{finalRoll}</span>
          </>
        ) : null}
      </p>

      <div className="flex gap-2">
        {(["low", "high", "exact"] as const).map((item) => (
          <button
            key={item}
            type="button"
            disabled={disabled || isPlaying || revealed}
            onClick={() => onModeChange(item)}
            className={clsx(
              "rounded-full px-3 py-1.5 text-xs font-bold capitalize transition-transform active:scale-95",
              mode === item
                ? "bg-white text-slate-900 shadow-sm"
                : "border border-white/30 bg-black/30 text-white hover:bg-black/40",
            )}
          >
            {item}
          </button>
        ))}
      </div>

      {mode === "exact" ? (
        <div className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }, (_, index) => {
            const face = index + 1;
            const isRoll = revealed && finalRoll === face;
            return (
              <button
                key={face}
                type="button"
                disabled={disabled || isPlaying || revealed}
                onClick={() => onValueChange(face)}
                className={clsx(
                  "grid h-10 w-10 place-items-center rounded-lg text-sm font-bold transition-transform active:scale-95",
                  isRoll
                    ? "instant-pop-in bg-amber-400 text-slate-900 ring-2 ring-amber-200"
                    : value === face
                      ? "bg-emerald-500 text-white shadow-sm"
                      : "border border-white/30 bg-black/30 text-white hover:bg-black/40",
                )}
              >
                {face}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs font-medium text-white/80">{mode === "low" ? "Win on 1–3" : "Win on 4–6"} · 1.9×</p>
      )}
    </div>
  );
}
