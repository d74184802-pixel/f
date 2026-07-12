"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import {
  createMonopolySpinController,
  monopolyRestingRotation,
  type MonopolySpinPhase,
} from "@/src/lib/animation/monopolySpinPhysics";
import type { InstantPlayResponse } from "@/src/types/instant.types";

interface MonopolyStageProps {
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
  onSpinComplete?: () => void;
}

/** API outcomes only — duplicated so the wheel has 8 even wedges that always match payouts. */
const OUTCOMES = [
  { key: "1x", label: "1×", multiplier: 1, color: "#c4a574", text: "#1c1917", street: "Baltic" },
  { key: "2x", label: "2×", multiplier: 2, color: "#2563eb", text: "#eff6ff", street: "Oriental" },
  { key: "5x", label: "5×", multiplier: 5, color: "#dc2626", text: "#fef2f2", street: "Kentucky" },
  { key: "10x", label: "10×", multiplier: 10, color: "#16a34a", text: "#f0fdf4", street: "Boardwalk" },
] as const;

const BOARD_SEGMENTS = [...OUTCOMES, ...OUTCOMES];

const LEGEND = OUTCOMES.map((o) => ({ label: o.label, color: o.color, street: o.street }));

function normalizeToken(raw: string): string {
  return raw.trim().toLowerCase().replace(/×/g, "x").replace(/\s+/g, "");
}

function parseMultiplier(result: InstantPlayResponse): number | null {
  const fromOutcome = Number(result.outcome.multiplier);
  if (Number.isFinite(fromOutcome) && fromOutcome > 0) return fromOutcome;

  const label = typeof result.outcome.label === "string" ? result.outcome.label : "";
  const match = label.match(/(\d+(?:\.\d+)?)\s*x/i);
  if (match) return Number(match[1]);

  const asNum = Number(label);
  if (Number.isFinite(asNum) && asNum > 0) return asNum;

  return null;
}

/**
 * Resolve board wedge from API outcome.
 * Prefer multiplier/label — never trust raw segment against a different segment count.
 */
export function resolveMonopolySegmentIndex(result: InstantPlayResponse | null | undefined): number {
  if (!result) return 0;

  const mult = parseMultiplier(result);
  if (mult != null) {
    const indices = BOARD_SEGMENTS.map((s, i) => (s.multiplier === mult ? i : -1)).filter((i) => i >= 0);
    if (indices.length) {
      const segment = result.outcome.segment;
      if (typeof segment === "number" && Number.isFinite(segment)) {
        const preferred = ((Math.round(segment) % BOARD_SEGMENTS.length) + BOARD_SEGMENTS.length) % BOARD_SEGMENTS.length;
        if (BOARD_SEGMENTS[preferred]?.multiplier === mult) return preferred;
      }
      // Pick the copy that needs the shorter forward travel from 0 for first spin feel
      return indices[0]!;
    }
  }

  const label = typeof result.outcome.label === "string" ? normalizeToken(result.outcome.label) : "";
  if (label) {
    const byLabel = BOARD_SEGMENTS.findIndex((s) => normalizeToken(s.label) === label);
    if (byLabel >= 0) return byLabel;
  }

  // Legacy: segment 0–3 maps to outcomes
  const segment = result.outcome.segment;
  if (typeof segment === "number" && Number.isFinite(segment)) {
    const outcomeIndex = ((Math.round(segment) % OUTCOMES.length) + OUTCOMES.length) % OUTCOMES.length;
    return outcomeIndex;
  }

  return 0;
}

function formatResultLabel(result: InstantPlayResponse): string {
  const mult = parseMultiplier(result);
  if (mult != null) return `${mult}×`;
  const label = typeof result.outcome.label === "string" ? result.outcome.label : null;
  if (label) return label.includes("×") || /x$/i.test(label) ? label.replace(/x$/i, "×") : `${label}×`;
  return "—";
}

function buildConicGradient(): string {
  const slice = 360 / BOARD_SEGMENTS.length;
  const stops = BOARD_SEGMENTS.map((seg, i) => {
    const start = i * slice;
    const end = (i + 1) * slice;
    return `${seg.color} ${start}deg ${end}deg`;
  });
  return `conic-gradient(from ${-slice / 2}deg, ${stops.join(", ")})`;
}

export function MonopolyStage({ isPlaying, result, onSpinComplete }: MonopolyStageProps) {
  const isLoading = Boolean(isPlaying && !result);
  const revealed = Boolean(result && !isPlaying);
  const segmentIndex = useMemo(() => resolveMonopolySegmentIndex(result), [result]);
  const displayLabel = result ? formatResultLabel(result) : null;
  const slice = 360 / BOARD_SEGMENTS.length;

  const boardRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef(createMonopolySpinController());
  const onSpinCompleteRef = useRef(onSpinComplete);
  const handedOffRef = useRef(false);
  const [phase, setPhase] = useState<MonopolySpinPhase>("idle");

  onSpinCompleteRef.current = onSpinComplete;

  useEffect(() => {
    const controller = controllerRef.current;

    const applyDeg = (deg: number) => {
      if (boardRef.current) boardRef.current.style.transform = `rotate(${deg}deg)`;
    };

    if (!isPlaying) {
      handedOffRef.current = false;
      if (!revealed) {
        controller.stop();
        applyDeg(0);
        setPhase("idle");
      } else if (result) {
        // Lock resting pose exactly on the winning wedge
        const resting = monopolyRestingRotation(segmentIndex);
        controller.setDeg(resting);
        applyDeg(resting);
        setPhase("complete");
      }
      return;
    }

    if (isLoading) {
      handedOffRef.current = false;
      controller.spinWaiting({
        onUpdate: (frame) => {
          applyDeg(frame.deg);
          setPhase((prev) => (prev === frame.phase ? prev : frame.phase));
        },
      });
      return () => {
        controller.pause();
      };
    }

    if (result && !handedOffRef.current) {
      handedOffRef.current = true;
      controller.spinTo(segmentIndex, {
        onUpdate: (frame) => {
          applyDeg(frame.deg);
          setPhase((prev) => (prev === frame.phase ? prev : frame.phase));
        },
        onComplete: () => {
          const resting = controller.getFrame().deg;
          applyDeg(resting);
          setPhase("complete");
          onSpinCompleteRef.current?.();
        },
      });
    }
  }, [isPlaying, isLoading, result, revealed, segmentIndex]);

  useEffect(() => {
    return () => controllerRef.current.stop();
  }, []);

  const statusPlaying =
    phase === "accelerating" || phase === "cruising"
      ? "Spinning the board…"
      : phase === "decelerating"
        ? "Slowing down…"
        : "Landing…";

  return (
    <div className="relative flex w-full flex-col gap-2.5 sm:gap-3">
      <div
        className="pointer-events-none absolute inset-0 rounded-xl"
        style={{
          background:
            "radial-gradient(ellipse 85% 65% at 50% 30%, rgba(124,58,237,0.2), transparent 58%)",
        }}
      />

      <div className="relative z-10 flex shrink-0 items-center justify-center px-0.5">
        {revealed && result ? (
          <div
            className={clsx(
              "instant-pop-in w-full rounded-xl border px-3 py-2 text-center backdrop-blur-sm",
              result.won
                ? "border-emerald-400/40 bg-emerald-950/55 text-emerald-50"
                : "border-red-400/30 bg-red-950/50 text-red-50",
            )}
          >
            <p className="text-sm font-black tracking-tight">{getInstantResultHeadline(result)}</p>
            <p className="mt-0.5 text-[11px] leading-snug opacity-90">
              {getInstantResultDetail("monopoly", result)}
            </p>
          </div>
        ) : isPlaying ? (
          <div className="flex items-center gap-2 rounded-full border border-violet-300/25 bg-black/35 px-3 py-1.5 text-[11px] font-semibold text-violet-100">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-300 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-violet-300" />
            </span>
            {statusPlaying}
          </div>
        ) : (
          <p className="text-center text-[11px] font-medium leading-snug text-violet-50/75">
            Spin the board · land a tile · up to <span className="font-bold text-amber-200">10×</span>
          </p>
        )}
      </div>

      <div
        className="relative z-10 mx-auto flex w-full max-w-[20rem] flex-col items-center gap-3 rounded-[1.15rem] border border-violet-400/20 px-3 py-4 sm:py-5"
        style={{
          background: "linear-gradient(165deg, #2e1065 0%, #1e1b4b 48%, #0f172a 100%)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -16px 28px rgba(0,0,0,0.35)",
        }}
      >
        <div className="relative h-[12.5rem] w-[12.5rem] sm:h-[13.5rem] sm:w-[13.5rem]">
          <div className="absolute -top-1 left-1/2 z-30 -translate-x-1/2">
            <div
              className={clsx(
                "h-0 w-0 border-l-[9px] border-r-[9px] border-t-[14px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]",
                phase === "decelerating" && "monopoly-pointer-nudge",
              )}
              aria-hidden
            />
          </div>

          <div
            className="absolute inset-0 rounded-full p-[0.55rem] shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
            style={{
              background: "linear-gradient(145deg, #a16207 0%, #78350f 45%, #451a03 100%)",
            }}
          >
            <div
              ref={boardRef}
              className={clsx(
                "relative h-full w-full overflow-hidden rounded-full border border-white/15 will-change-transform",
                revealed && result?.won && "ring-2 ring-emerald-400/55",
                revealed && result && !result.won && "ring-2 ring-red-400/40",
              )}
              style={{
                background: buildConicGradient(),
                transform: "rotate(0deg)",
              }}
            >
              {BOARD_SEGMENTS.map((seg, i) => {
                const angle = i * slice;
                return (
                  <span
                    key={`${seg.key}-${i}`}
                    className="absolute left-1/2 top-1/2 -ml-4 flex w-8 flex-col items-center text-center"
                    style={{
                      color: seg.text,
                      transform: `rotate(${angle}deg) translateY(-4.05rem)`,
                      textShadow: "0 1px 2px rgba(0,0,0,0.35)",
                    }}
                  >
                    <span className="text-[11px] font-black leading-none tracking-tight sm:text-xs">
                      {seg.label}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="absolute inset-0 z-20 grid place-items-center">
            <div
              className={clsx(
                "grid h-[4.25rem] w-[4.25rem] place-items-center rounded-full border-2 border-amber-200/40 bg-gradient-to-br from-slate-900 via-slate-950 to-black text-center shadow-[0_6px_16px_rgba(0,0,0,0.5)]",
                revealed && "instant-pop-in",
              )}
            >
              {revealed && displayLabel ? (
                <p className="text-sm font-black leading-none text-amber-100">{displayLabel}</p>
              ) : (
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-white/70">
                  {isPlaying ? "…" : "SPIN"}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {LEGEND.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/30 px-2 py-0.5 text-[10px] font-bold text-white/85"
            >
              <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
              {item.label}
            </span>
          ))}
        </div>

        {revealed && displayLabel ? (
          <p className="instant-pop-in text-center text-xs font-semibold text-violet-100/90">
            Landed on <span className="font-black text-amber-200">{displayLabel}</span>
          </p>
        ) : (
          <p className="text-center text-[11px] font-medium text-white/55">Watch the pointer at the top</p>
        )}
      </div>
    </div>
  );
}
