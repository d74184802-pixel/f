"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import type { CSSProperties } from "react";
import { Sparkles } from "lucide-react";
import { InstantStageStatus } from "@/src/components/instant/InstantStageStatus";
import { PLINKO_DROP_MS } from "@/src/components/instant/instantAnimations";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import {
  PLINKO_MULTIPLIERS,
  PLINKO_PEG_ROWS,
  plinkoBucketLeft,
  plinkoBucketTier,
  plinkoPegLeft,
  plinkoPegTop,
} from "@/src/components/instant/plinkoLayout";
import { usePlinkoBoardMetrics } from "@/src/hooks/usePlinkoBoardMetrics";
import { playPlinkoBounce, playPlinkoLand, playPlinkoRelease } from "@/src/lib/sounds/plinkoSounds";
import type { InstantPlayResponse } from "@/src/types/instant.types";

const BOUNCE_TIMES_MS = [160, 360, 560, 760, 960, 1160, 1400, 1680, 1960, 2240];

const BUCKET_TIER_CLASS = {
  loss: {
    idle: "border-rose-400/30 bg-gradient-to-b from-rose-950/80 to-rose-900/50 text-rose-100",
    active: "bg-gradient-to-b from-rose-500 to-rose-700 text-white ring-2 ring-rose-300 shadow-[0_0_18px_rgba(244,63,94,0.55)]",
  },
  neutral: {
    idle: "border-amber-400/30 bg-gradient-to-b from-amber-950/70 to-amber-900/45 text-amber-100",
    active: "bg-gradient-to-b from-amber-400 to-amber-500 text-slate-900 ring-2 ring-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.55)]",
  },
  win: {
    idle: "border-teal-400/30 bg-gradient-to-b from-teal-950/75 to-teal-900/50 text-teal-100",
    active: "bg-gradient-to-b from-teal-400 to-emerald-500 text-slate-900 ring-2 ring-teal-200 shadow-[0_0_18px_rgba(45,212,191,0.55)]",
  },
  jackpot: {
    idle: "border-yellow-400/35 bg-gradient-to-b from-yellow-950/80 to-amber-900/55 text-yellow-100",
    active: "bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-500 text-slate-900 ring-2 ring-yellow-200 shadow-[0_0_22px_rgba(250,204,21,0.7)]",
  },
} as const;

interface PlinkoStageProps {
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
}

function PlinkoBall({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={clsx("relative", className)} style={style}>
      <div className="absolute inset-[12%] rounded-full bg-white/35 blur-[1px]" />
      <div className="h-full w-full rounded-full border-2 border-yellow-100/90 bg-gradient-to-br from-yellow-100 via-yellow-400 to-amber-600 shadow-[inset_0_-2px_4px_rgba(180,83,9,0.35)]" />
    </div>
  );
}

export function PlinkoStage({ isPlaying, result }: PlinkoStageProps) {
  const measureRef = useRef<HTMLDivElement>(null);
  const { scale } = usePlinkoBoardMetrics(measureRef);
  const revealed = Boolean(result && !isPlaying);
  const bucket = typeof result?.outcome.bucket === "number" ? result.outcome.bucket : null;
  const endX = bucket !== null ? plinkoBucketLeft(bucket) : "50%";
  const [hitPeg, setHitPeg] = useState<string | null>(null);
  const [dropAnimKey, setDropAnimKey] = useState(0);
  const releasePlayedRef = useRef(false);
  const lastDropBucketRef = useRef<number | null>(null);

  const phase = isPlaying ? "playing" : revealed ? "result" : "idle";
  const showIdleBall = !isPlaying && !revealed;
  const showDroppingBall = isPlaying;
  const showLandedBall = revealed && bucket !== null;
  const landedMultiplier = bucket !== null ? PLINKO_MULTIPLIERS[bucket] : null;
  const isJackpot = landedMultiplier !== null && landedMultiplier >= 3;

  const pegs = useMemo(
    () =>
      Array.from({ length: PLINKO_PEG_ROWS }, (_, row) =>
        Array.from({ length: row + 3 }, (_, peg) => ({ id: `${row}-${peg}`, row, peg })),
      ).flat(),
    [],
  );

  useEffect(() => {
    if (!isPlaying) {
      releasePlayedRef.current = false;
      lastDropBucketRef.current = null;
      return;
    }

    if (!releasePlayedRef.current) {
      playPlinkoRelease();
      releasePlayedRef.current = true;
    }

    const targetBucket = bucket ?? -1;
    if (lastDropBucketRef.current !== targetBucket) {
      lastDropBucketRef.current = targetBucket;
      setDropAnimKey((key) => key + 1);
    }
  }, [isPlaying, bucket]);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const bounceTimers = BOUNCE_TIMES_MS.map((delay, index) =>
      window.setTimeout(() => {
        playPlinkoBounce(index);
        const peg = pegs[index % pegs.length];
        if (peg) {
          setHitPeg(peg.id);
          window.setTimeout(() => setHitPeg(null), 150);
        }
      }, delay),
    );

    const landTimer = window.setTimeout(() => {
      if (result) {
        playPlinkoLand(Boolean(result.won));
      }
    }, PLINKO_DROP_MS);

    return () => {
      bounceTimers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(landTimer);
    };
  }, [dropAnimKey, isPlaying, pegs, result]);

  const ballVars = {
    "--plinko-end-x": endX,
    "--plinko-scale": scale,
  } as CSSProperties;

  return (
    <div className="plinko-stage-grid grid h-full min-h-0 w-full min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-0.5">
      {phase === "idle" ? (
        <div className="shrink-0 space-y-0.5">
          <InstantStageStatus
            phase={phase}
            idleText="Drop the ball — center slots pay up to 5×."
            playingText=""
            won={result?.won}
          />
          <div className="flex items-center justify-between gap-1 px-0.5">
            <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-white/35">Slots</span>
            <div className="flex flex-wrap items-center justify-end gap-0.5">
              {PLINKO_MULTIPLIERS.map((multiplier) => {
                const tier = plinkoBucketTier(multiplier);
                return (
                  <span
                    key={multiplier}
                    className={clsx(
                      "rounded-full px-1 py-px text-[8px] font-black tabular-nums",
                      tier === "loss" && "bg-rose-500/20 text-rose-200",
                      tier === "neutral" && "bg-amber-500/20 text-amber-200",
                      tier === "win" && "bg-teal-500/20 text-teal-200",
                      tier === "jackpot" && "bg-yellow-500/25 text-yellow-100",
                    )}
                  >
                    {multiplier}×
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="shrink-0">
          <InstantStageStatus
            phase={phase}
            idleText=""
            playingText={bucket === null ? "Releasing ball…" : "Ball bouncing…"}
            headline={result && !isPlaying ? getInstantResultHeadline(result) : undefined}
            detail={result && !isPlaying ? getInstantResultDetail("plinko", result) : undefined}
            won={result?.won}
          />
        </div>
      )}

      <div ref={measureRef} className="flex min-h-[min(44dvh,100%)] min-w-0 flex-1 items-stretch overflow-hidden">
        <div
          className={clsx(
            "plinko-board-hd relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-teal-300/20",
            "bg-gradient-to-b from-[#0a2f2c] via-[#0d3d38] to-[#061a18]",
            "shadow-[inset_0_1px_0_rgba(94,201,184,0.15),0_12px_40px_rgba(0,0,0,0.5)]",
            isPlaying && "plinko-board-active",
            revealed && isJackpot && "plinko-board-jackpot",
          )}
          style={ballVars}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(94,201,184,0.12),transparent_65%)]" />
          <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:14px_14px]" />

          <div className="relative z-10 flex shrink-0 flex-col items-center pt-[calc(0.35rem*var(--plinko-scale,1))]">
            <div className="plinko-drop-chute relative">
              <div className="absolute inset-x-0 top-0 h-full rounded-b-2xl border border-b-0 border-teal-200/40 bg-gradient-to-b from-teal-300/30 to-transparent" />
              <div className="absolute left-1/2 top-1/2 h-[55%] w-[35%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/40" />
            </div>
            {showIdleBall ? (
              <div className="plinko-drop-label mt-0.5 flex items-center gap-0.5 font-semibold uppercase tracking-wider text-teal-200/50">
                <span className="plinko-drop-hint size-1 rounded-full bg-teal-300/70" />
                Drop
                <span className="plinko-drop-hint size-1 rounded-full bg-teal-300/70 [animation-delay:0.2s]" />
              </div>
            ) : null}
          </div>

          <div className="relative isolate min-h-0 w-full flex-1 overflow-hidden">
            {pegs.map(({ id, row, peg }) => (
              <span
                key={id}
                className={clsx(
                  "plinko-peg absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full",
                  "bg-gradient-to-br from-white via-slate-100 to-slate-300",
                  "shadow-[0_1px_3px_rgba(0,0,0,0.45),0_0_10px_rgba(255,255,255,0.25)]",
                  hitPeg === id && "plinko-peg-hit z-20 scale-125 from-yellow-100 to-amber-300",
                )}
                style={{ top: plinkoPegTop(row), left: plinkoPegLeft(row, peg) }}
              />
            ))}

            {showIdleBall ? (
              <PlinkoBall
                className="plinko-ball plinko-ball-glow absolute left-1/2 top-[8%] z-30 -translate-x-1/2 -translate-y-1/2"
                style={ballVars}
              />
            ) : null}

            {showDroppingBall ? (
              <PlinkoBall
                key={`drop-${dropAnimKey}`}
                className="plinko-ball plinko-full-drop absolute left-1/2 top-0 z-30 -translate-x-1/2 -translate-y-1/2"
                style={ballVars}
              />
            ) : null}

            {showLandedBall ? (
              <PlinkoBall
                className={clsx(
                  "plinko-ball plinko-ball-glow absolute z-30 -translate-x-1/2 -translate-y-1/2",
                  isJackpot ? "plinko-ball-jackpot" : "instant-pop-in",
                )}
                style={{
                  ...ballVars,
                  left: endX,
                  top: "86%",
                }}
              />
            ) : null}

            <div className="pointer-events-none absolute inset-x-[5%] bottom-[11%] border-t border-dashed border-teal-200/15" />
          </div>

          <div className="plinko-bucket-panel relative z-10 shrink-0 border-t border-teal-300/15 bg-black/25">
            <div className="plinko-bucket-row grid grid-cols-7">
              {PLINKO_MULTIPLIERS.map((multiplier, index) => {
                const tier = plinkoBucketTier(multiplier);
                const isActive = revealed && bucket === index;
                const styles = BUCKET_TIER_CLASS[tier];

                return (
                  <div key={multiplier} className="relative min-w-0">
                    <div
                      className={clsx(
                        "plinko-bucket-divider absolute left-1/2 z-0 -translate-x-1/2",
                        "border-l border-r border-teal-200/20",
                        isActive ? "border-teal-200/50" : "border-white/10",
                      )}
                    />
                    <div
                      className={clsx(
                        "plinko-bucket relative z-10 min-w-0 rounded-lg border text-center font-black leading-none tabular-nums transition-all duration-300",
                        isActive ? clsx("instant-pop-in scale-105", styles.active) : styles.idle,
                        isActive && tier === "jackpot" && "instant-bucket-glow",
                      )}
                    >
                      {multiplier}×
                    </div>
                  </div>
                );
              })}
            </div>

            {revealed && landedMultiplier !== null && isJackpot ? (
              <div
                className={clsx(
                  "plinko-result-banner mx-[calc(0.2rem*var(--plinko-scale,1))] mb-[calc(0.2rem*var(--plinko-scale,1))] flex items-center justify-center gap-1.5 rounded-lg px-2 py-1 text-center font-bold",
                  "bg-yellow-500/15 text-yellow-100",
                )}
              >
                <Sparkles className="size-3 shrink-0 text-yellow-300" />
                Jackpot {landedMultiplier}×
                <Sparkles className="size-3 shrink-0 text-yellow-300" />
              </div>
            ) : null}
          </div>

          {revealed && isJackpot ? (
            <>
              <span className="plinko-sparkle pointer-events-none absolute left-[12%] top-[18%] text-yellow-300/80" />
              <span className="plinko-sparkle pointer-events-none absolute right-[14%] top-[28%] text-teal-200/70 [animation-delay:0.35s]" />
              <span className="plinko-sparkle pointer-events-none absolute left-[20%] bottom-[32%] text-amber-200/60 [animation-delay:0.7s]" />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
