"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import type { CSSProperties } from "react";
import { InstantStageStatus } from "@/src/components/instant/InstantStageStatus";
import { PLINKO_DROP_MS } from "@/src/components/instant/instantAnimations";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import {
  PLINKO_MULTIPLIERS,
  PLINKO_PEG_ROWS,
  plinkoBucketLeft,
  plinkoPegLeft,
  plinkoPegTop,
} from "@/src/components/instant/plinkoLayout";
import { playPlinkoBounce, playPlinkoLand, playPlinkoRelease } from "@/src/lib/sounds/plinkoSounds";
import type { InstantPlayResponse } from "@/src/types/instant.types";

const BOUNCE_TIMES_MS = [160, 360, 560, 760, 960, 1160, 1400, 1680, 1960, 2240];

interface PlinkoStageProps {
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
}

export function PlinkoStage({ isPlaying, result }: PlinkoStageProps) {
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

  const ballVars = { "--plinko-end-x": endX } as CSSProperties;

  return (
    <div className="plinko-stage-grid grid h-full min-h-0 w-full min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-[clamp(0.2rem,0.8dvh,0.4rem)]">
      <div className="shrink-0">
        <InstantStageStatus
          phase={phase}
          idleText="Yellow ball drops from the top · red slots pay less than your bet."
          playingText={bucket === null ? "Dropping ball from the top…" : "Ball bouncing down the board…"}
          headline={result && !isPlaying ? getInstantResultHeadline(result) : undefined}
          detail={result && !isPlaying ? getInstantResultDetail("plinko", result) : undefined}
          won={result?.won}
        />
      </div>

      <div className="flex min-h-0 min-w-0 items-center justify-center overflow-hidden">
        <div className="plinko-board-hd flex h-full max-h-full w-full max-w-[min(100%,20rem)] min-w-0 flex-col overflow-hidden rounded-xl border border-white/15 bg-black/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_28px_rgba(0,0,0,0.45)]">
          <div className="relative isolate min-h-0 w-full flex-1 overflow-hidden">
            <div className="absolute left-1/2 top-0 z-10 h-[clamp(0.85rem,3dvh,1.35rem)] w-[clamp(1.75rem,14%,2.75rem)] -translate-x-1/2 rounded-b-xl border border-b-0 border-yellow-300/50 bg-gradient-to-b from-yellow-300/35 to-transparent" />

            {pegs.map(({ id, row, peg }) => (
              <span
                key={id}
                className={clsx(
                  "absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 shadow-[0_0_8px_rgba(255,255,255,0.5)]",
                  "size-[clamp(0.35rem,min(1.4dvh,2.8vw),0.7rem)]",
                  isPlaying && peg % 2 === row % 2 && "soft-pulse",
                  hitPeg === id && "scale-125 bg-yellow-200",
                )}
                style={{ top: plinkoPegTop(row), left: plinkoPegLeft(row, peg) }}
              />
            ))}

            {showIdleBall ? (
              <div
                className="plinko-ball-glow absolute left-1/2 top-[4%] z-30 size-[clamp(0.85rem,min(3.2dvh,6vw),1.35rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-yellow-100 bg-gradient-to-br from-yellow-200 via-yellow-400 to-yellow-500"
                style={ballVars}
              />
            ) : null}

            {showDroppingBall ? (
              <div
                key={`drop-${dropAnimKey}`}
                className="plinko-full-drop absolute left-1/2 top-0 z-30 size-[clamp(0.85rem,min(3.2dvh,6vw),1.35rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-yellow-100 bg-gradient-to-br from-yellow-200 via-yellow-400 to-yellow-500 shadow-[0_0_20px_rgba(250,204,21,0.95)]"
                style={ballVars}
              />
            ) : null}

            {showLandedBall ? (
              <div
                className="plinko-ball-glow instant-pop-in absolute z-30 size-[clamp(0.85rem,min(3.2dvh,6vw),1.35rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-yellow-100 bg-gradient-to-br from-yellow-200 via-yellow-400 to-yellow-500"
                style={{
                  ...ballVars,
                  left: endX,
                  top: "88%",
                }}
              />
            ) : null}

            <div className="pointer-events-none absolute inset-x-[6%] bottom-[10%] border-t border-dashed border-white/15" />
          </div>

          <div className="plinko-bucket-row grid shrink-0 grid-cols-7 gap-[clamp(0.1rem,0.35dvh,0.25rem)] border-t border-white/10 bg-black/30 p-[clamp(0.15rem,0.7dvh,0.45rem)]">
            {PLINKO_MULTIPLIERS.map((multiplier, index) => (
              <div
                key={multiplier}
                className={clsx(
                  "min-w-0 rounded-md py-[clamp(0.15rem,0.7dvh,0.4rem)] text-center text-[clamp(0.45rem,min(1.6dvh,2.6vw),0.7rem)] font-black leading-tight",
                  revealed && bucket === index
                    ? "instant-pop-in scale-105 ring-2 ring-yellow-300"
                    : "border",
                  multiplier < 1
                    ? revealed && bucket === index
                      ? "bg-red-500 text-white ring-red-300"
                      : "border-red-400/40 bg-red-950/70 text-red-100"
                    : multiplier === 1
                      ? revealed && bucket === index
                        ? "bg-yellow-400 text-slate-900 ring-yellow-200"
                        : "border-yellow-400/35 bg-yellow-950/50 text-yellow-100"
                      : revealed && bucket === index
                        ? "bg-emerald-400 text-slate-900 ring-emerald-200"
                        : "border-emerald-400/35 bg-emerald-950/55 text-emerald-100",
                )}
              >
                {multiplier}x
              </div>
            ))}
          </div>

          {revealed && bucket !== null ? (
            <p className="shrink-0 border-t border-white/10 px-2 py-[clamp(0.2rem,0.75dvh,0.4rem)] text-center text-[clamp(0.6rem,1.6dvh,0.8rem)] font-bold text-yellow-300">
              Landed on {PLINKO_MULTIPLIERS[bucket]}×
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
