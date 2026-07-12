"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import type { InstantPlayResponse } from "@/src/types/instant.types";

export const HORSES = [
  { name: "Thunder", multiplier: 2, silk: "#0ea5e9", silkDark: "#0369a1" },
  { name: "Blaze", multiplier: 3, silk: "#f97316", silkDark: "#c2410c" },
  { name: "Comet", multiplier: 5, silk: "#a855f7", silkDark: "#7e22ce" },
  { name: "Shadow", multiplier: 8, silk: "#64748b", silkDark: "#334155" },
  { name: "Maverick", multiplier: 12, silk: "#eab308", silkDark: "#a16207" },
] as const;

interface HorseRacingStageProps {
  horse: number;
  onHorseChange: (horse: number) => void;
  isLoading?: boolean;
  isAnimating?: boolean;
  result?: InstantPlayResponse | null;
  disabled?: boolean;
}

function laneOffset(index: number, winner: number): number {
  if (index === winner) return 0;
  return 0.12 + ((index * 3 + winner) % 5) * 0.045;
}

function HorseIcon({
  size = "md",
  bounce = false,
  delayMs = 0,
}: {
  size?: "sm" | "md" | "lg";
  bounce?: boolean;
  delayMs?: number;
}) {
  const text =
    size === "lg" ? "text-[1.75rem] sm:text-[2rem]" : size === "sm" ? "text-lg" : "text-[1.35rem] sm:text-2xl";

  return (
    <span
      className={clsx(
        "inline-block leading-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]",
        text,
        bounce && "horse-race-bob",
      )}
      style={bounce ? { animationDelay: `${delayMs}ms` } : undefined}
      aria-hidden
    >
      🐎
    </span>
  );
}

export function HorseRacingStage({
  horse,
  onHorseChange,
  isLoading = false,
  isAnimating = false,
  result,
  disabled,
}: HorseRacingStageProps) {
  const showRace = isLoading || isAnimating;
  const revealed = Boolean(result && !showRace);
  const winner = typeof result?.outcome.winner === "number" ? result.outcome.winner : null;
  const locked = Boolean(disabled || showRace || revealed);
  const [laneProgress, setLaneProgress] = useState<number[]>(() => HORSES.map(() => 0));

  useEffect(() => {
    if (!isAnimating || winner === null) {
      if (!showRace) {
        setLaneProgress(HORSES.map(() => 0));
      } else if (isLoading) {
        setLaneProgress(HORSES.map((_, i) => 4 + (i % 2) * 2));
      }
      return;
    }

    const duration = 2800;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 2.6);

      setLaneProgress(
        HORSES.map((_, index) => {
          if (index === winner) return eased * 100;
          const behind = laneOffset(index, winner);
          return Math.min(eased * (100 - behind * 100), 88);
        }),
      );

      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isAnimating, winner, showRace, isLoading]);

  return (
    <div className="relative flex w-full flex-col gap-3">
      {/* Hero strip */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/20 bg-gradient-to-r from-amber-500/15 via-transparent to-emerald-500/10 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400/20 text-xl shadow-inner">
            🐎
          </span>
          <div>
            <p className="text-sm font-black text-white">Turf Classic</p>
            <p className="text-[10px] font-semibold text-amber-100/70">5 horses · winner takes the purse</p>
          </div>
        </div>
        <span className="rounded-full bg-black/30 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-amber-200">
          Up to 12×
        </span>
      </div>

      {/* Status */}
      <div className="flex min-h-[2.5rem] items-center justify-center">
        {revealed && result ? (
          <div
            className={clsx(
              "instant-pop-in w-full rounded-xl border px-3 py-2 text-center",
              result.won
                ? "border-amber-300/50 bg-amber-500/15 text-amber-50"
                : "border-red-400/35 bg-red-500/15 text-red-50",
            )}
          >
            <p className="text-sm font-black">{getInstantResultHeadline(result)}</p>
            <p className="mt-0.5 text-[11px] opacity-90">{getInstantResultDetail("horse-racing", result)}</p>
          </div>
        ) : showRace ? (
          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-semibold text-amber-100">
            <HorseIcon size="sm" bounce />
            {isLoading ? "Horses to the gate…" : "And they're off!"}
          </div>
        ) : (
          <p className="text-center text-[11px] font-medium text-white/65">
            Tap a horse below, then start the race
          </p>
        )}
      </div>

      {/* Track */}
      <div
        className="relative overflow-hidden rounded-2xl border border-white/10 p-3"
        style={{
          background:
            "radial-gradient(ellipse 120% 80% at 50% 0%, rgba(74,222,128,0.12), transparent 45%), linear-gradient(180deg, #1a3a24 0%, #2d1b0e 14%, #4a3118 50%, #2d1b0e 86%, #1a3a24 100%)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1), 0 12px 40px rgba(0,0,0,0.35)",
        }}
      >
        <div className="mb-2.5 flex items-end justify-between px-0.5 text-[9px] font-black uppercase tracking-[0.14em] text-white/40">
          <span>Start</span>
          <span className="text-amber-200/70">Finish</span>
        </div>

        <div className="relative space-y-1.5">
          {/* Checkered finish */}
          <div
            className="pointer-events-none absolute inset-y-0 right-[8%] z-20 w-3 rounded-sm"
            style={{
              backgroundImage:
                "conic-gradient(#f8fafc 25%, #0f172a 0 50%, #f8fafc 0 75%, #0f172a 0)",
              backgroundSize: "8px 8px",
              boxShadow: "0 0 0 1px rgba(0,0,0,0.4)",
            }}
            aria-hidden
          />

          {HORSES.map((entry, index) => {
            const isPicked = horse === index;
            const isWinnerLane = (isAnimating || revealed) && winner === index;
            const progress = laneProgress[index] ?? 0;

            return (
              <div
                key={entry.name}
                className={clsx(
                  "relative h-11 overflow-hidden rounded-xl border sm:h-12",
                  isWinnerLane
                    ? "border-amber-300/60 bg-amber-400/15 ring-1 ring-amber-300/30"
                    : isPicked
                      ? "border-white/35 bg-white/10"
                      : "border-white/10 bg-black/30",
                )}
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, transparent 0 12px, rgba(255,255,255,0.04) 12px 13px)",
                  }}
                />

                <div
                  className="absolute inset-y-0 left-0 opacity-80"
                  style={{
                    width: `${Math.max(progress, 3)}%`,
                    background: `linear-gradient(90deg, ${entry.silkDark}55, ${entry.silk}22)`,
                  }}
                />

                {/* Silk number badge */}
                <div
                  className="absolute left-1.5 top-1/2 z-10 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-[11px] font-black text-white shadow-md"
                  style={{ background: `linear-gradient(145deg, ${entry.silk}, ${entry.silkDark})` }}
                >
                  {index + 1}
                </div>

                {/* Horse icon runner */}
                <div
                  className="absolute top-1/2 z-10 -translate-y-1/2"
                  style={{ left: `calc(${Math.max(12, Math.min(progress, 90))}% - 0.75rem)` }}
                >
                  <HorseIcon size="md" bounce={isAnimating} delayMs={index * 35} />
                </div>

                {!showRace ? (
                  <span className="absolute left-11 top-1/2 -translate-y-1/2 text-[11px] font-bold text-white/75">
                    {entry.name}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Horse pick cards */}
      <div className="grid grid-cols-1 gap-2">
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
                "flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 text-left transition active:scale-[0.99] disabled:cursor-not-allowed",
                isWinner
                  ? "border-amber-300/70 bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-950 shadow-[0_10px_28px_rgba(245,158,11,0.35)]"
                  : isPicked
                    ? "border-white/20 text-white shadow-lg"
                    : "border-white/12 bg-white/[0.07] text-white hover:bg-white/[0.11]",
              )}
              style={
                isPicked && !isWinner
                  ? { background: `linear-gradient(105deg, ${entry.silkDark} 0%, ${entry.silk} 100%)` }
                  : undefined
              }
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  className={clsx(
                    "relative grid h-11 w-11 shrink-0 place-items-center rounded-xl",
                    isWinner || isPicked ? "bg-black/20" : "bg-black/25",
                  )}
                >
                  <HorseIcon size="sm" />
                  <span
                    className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full text-[9px] font-black text-white ring-2 ring-black/20"
                    style={{ background: entry.silkDark }}
                  >
                    {index + 1}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-black tracking-tight">{entry.name}</span>
                  <span className={clsx("text-[10px] font-semibold", isWinner || isPicked ? "opacity-80" : "text-white/50")}>
                    {isWinner ? "🏆 Winner" : isPicked ? "Your pick" : "Tap to select"}
                  </span>
                </span>
              </span>
              <span
                className={clsx(
                  "shrink-0 rounded-full px-2.5 py-1 text-xs font-black tabular-nums",
                  isWinner || isPicked ? "bg-black/15" : "bg-amber-300/15 text-amber-200",
                )}
              >
                {entry.multiplier}×
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
