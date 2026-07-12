"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import {
  createRouletteSpinController,
  pointerAngleForPocket,
  type RouletteSpinFrame,
  type RouletteSpinPhase,
} from "@/src/lib/animation/rouletteSpinPhysics";
import {
  notifyRouletteBallDrop,
  notifyRouletteLand,
  startRouletteWaitSpin,
  syncRouletteSpinAudio,
} from "@/src/lib/sounds/rouletteSounds";

/** European single-zero wheel order (clockwise from 0). */
export const WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14,
  31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];

export const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

const STEP = 360 / WHEEL_ORDER.length;
const SIZE = 340;
const RADIUS = SIZE / 2;
const ROTOR_INSET = 38;
const ROTOR_SIZE = SIZE - ROTOR_INSET * 2;
const ROTOR_RADIUS = ROTOR_SIZE / 2;
const BALL_OUTER_RADIUS = RADIUS - 22;
const BALL_INNER_RADIUS = RADIUS - 48;
const MAX_OMEGA = 920;

function lerpRadius(t: number): number {
  return BALL_OUTER_RADIUS + (BALL_INNER_RADIUS - BALL_OUTER_RADIUS) * t;
}

function phaseToAudioPhase(phase: RouletteSpinPhase): "cruise" | "decel" | "settle" {
  if (phase === "cruising" || phase === "accelerating") return "cruise";
  if (phase === "decelerating") return "decel";
  return "settle";
}

export function pocketColor(value: number): string {
  if (value === 0) return "#0d7a45";
  return RED_NUMBERS.has(value) ? "#b91c1c" : "#111827";
}

export function pocketColorName(value: number): "Red" | "Black" | "Green" {
  if (value === 0) return "Green";
  return RED_NUMBERS.has(value) ? "Red" : "Black";
}

const CONIC = `conic-gradient(from ${-STEP / 2}deg, ${WHEEL_ORDER.map(
  (value, index) => `${pocketColor(value)} ${index * STEP}deg ${(index + 1) * STEP}deg`,
).join(", ")})`;

const FRETS = `repeating-conic-gradient(from ${-STEP / 2}deg, transparent 0deg ${STEP - 0.85}deg, rgba(212,175,55,0.55) ${STEP - 0.85}deg ${STEP - 0.45}deg, rgba(0,0,0,0.65) ${STEP - 0.45}deg ${STEP}deg)`;

const WOOD_BOWL = [
  "radial-gradient(ellipse 120% 80% at 28% 18%, rgba(255,255,255,0.14), transparent 45%)",
  "radial-gradient(ellipse 90% 70% at 72% 82%, rgba(0,0,0,0.35), transparent 50%)",
  "repeating-linear-gradient(105deg, rgba(0,0,0,0.08) 0 2px, transparent 2px 7px)",
  "linear-gradient(145deg, #6b3f1f 0%, #4a2810 28%, #3d1f0a 52%, #5c3317 78%, #2a1508 100%)",
].join(", ");

interface RouletteWheelProps {
  spin: number | null;
  isSpinning: boolean;
  isSettling: boolean;
  isPlaying?: boolean;
  won?: boolean;
  onSpinComplete?: () => void;
}

function applyRestingPose(
  spinValue: number,
  wheelEl: HTMLDivElement | null,
  ballOrbitEl: HTMLDivElement | null,
  ballEl: HTMLSpanElement | null,
): void {
  const targetIndex = WHEEL_ORDER.indexOf(spinValue);
  if (targetIndex < 0) return;

  const angle = pointerAngleForPocket(targetIndex, WHEEL_ORDER.length);
  if (wheelEl) wheelEl.style.transform = `rotate(${angle}deg)`;
  if (ballOrbitEl) ballOrbitEl.style.transform = "rotate(0deg)";
  if (ballEl) ballEl.style.transform = `translateY(-${BALL_INNER_RADIUS}px)`;
}

function GoldDeflectors() {
  return (
    <>
      {[0, 90, 180, 270].map((deg) => (
        <div
          key={deg}
          className="absolute left-1/2 top-1/2 h-2.5 w-2.5"
          style={{
            transform: `rotate(${deg}deg) translateY(-${RADIUS - 14}px) translateX(-50%)`,
            transformOrigin: "50% 0",
          }}
        >
          <div
            className="h-full w-full rotate-45 rounded-[1px]"
            style={{
              background: "linear-gradient(135deg, #fef08a, #ca8a04 45%, #854d0e)",
              boxShadow: "0 1px 2px rgba(0,0,0,0.6)",
            }}
          />
        </div>
      ))}
    </>
  );
}

function CenterTurret() {
  const arm = "M46 48 L54 48 L53 18 Q50 14 47 18 Z";
  return (
    <div
      className="relative grid place-items-center rounded-full"
      style={{
        width: ROTOR_SIZE * 0.34,
        height: ROTOR_SIZE * 0.34,
        background: WOOD_BOWL,
        boxShadow:
          "0 8px 20px rgba(0,0,0,0.55), inset 0 2px 4px rgba(255,255,255,0.12), inset 0 -4px 8px rgba(0,0,0,0.45)",
      }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-[8%]" aria-hidden>
        <defs>
          <linearGradient id="roulette-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="45%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
        </defs>
        {[0, 90, 180, 270].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 50 50)`}>
            <path d={arm} fill="url(#roulette-gold)" stroke="#78350f" strokeWidth="0.6" />
            <ellipse cx="50" cy="16" rx="5.5" ry="4" fill="url(#roulette-gold)" stroke="#78350f" strokeWidth="0.5" />
          </g>
        ))}
        <circle cx="50" cy="50" r="9" fill="url(#roulette-gold)" stroke="#78350f" strokeWidth="0.8" />
        <circle cx="50" cy="50" r="4.5" fill="#451a03" />
      </svg>
    </div>
  );
}

export function RouletteWheel({
  spin,
  isSpinning: _isSpinning,
  isSettling: _isSettling,
  isPlaying = false,
  won,
  onSpinComplete,
}: RouletteWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const ballOrbitRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLSpanElement>(null);

  const controller = useMemo(() => createRouletteSpinController({ segmentCount: WHEEL_ORDER.length }), []);
  const spinToStartedRef = useRef(false);
  const ballDropNotifiedRef = useRef(false);
  const wonRef = useRef(won ?? false);
  const spinRef = useRef(spin);
  const onSpinCompleteRef = useRef(onSpinComplete);
  const [landed, setLanded] = useState(false);
  const applyFrameRef = useRef<(wheelDeg: number, ballOrbitDeg: number, ballRadiusT: number, wheelOmega: number, phase: RouletteSpinPhase) => void>(() => {});

  onSpinCompleteRef.current = onSpinComplete;

  const winIndex = spin !== null ? WHEEL_ORDER.indexOf(spin) : -1;

  applyFrameRef.current = (
    wheelDeg: number,
    ballOrbitDeg: number,
    ballRadiusT: number,
    wheelOmega: number,
    phase: RouletteSpinPhase,
  ) => {
    if (wheelRef.current) {
      wheelRef.current.style.transform = `rotate(${wheelDeg}deg)`;
    }
    if (ballOrbitRef.current) {
      ballOrbitRef.current.style.transform = `rotate(${ballOrbitDeg}deg)`;
    }
    if (ballRef.current) {
      ballRef.current.style.transform = `translateY(-${lerpRadius(ballRadiusT)}px)`;
    }

    const speed = Math.min(1, Math.abs(wheelOmega) / MAX_OMEGA);
    syncRouletteSpinAudio(speed, phaseToAudioPhase(phase), ballOrbitDeg);

    if (!ballDropNotifiedRef.current && ballRadiusT > 0.08) {
      ballDropNotifiedRef.current = true;
      notifyRouletteBallDrop();
    }
  };

  useEffect(() => {
    wonRef.current = won ?? false;
  }, [won]);

  useEffect(() => {
    if (isPlaying || spin === null) return;
    // Never snap over a live decelerate — that caused the mid/end jump
    if (controller.isRunning()) return;
    applyRestingPose(spin, wheelRef.current, ballOrbitRef.current, ballRef.current);
  }, [controller, isPlaying, spin]);

  useEffect(() => {
    spinRef.current = spin;

    if (!isPlaying) {
      // Let an in-flight decelerate finish; only tear down when idle
      if (!controller.isRunning()) {
        spinToStartedRef.current = false;
        ballDropNotifiedRef.current = false;
      }
      return undefined;
    }

    setLanded(false);

    const callbacks = {
      onUpdate: (frame: RouletteSpinFrame) => {
        applyFrameRef.current(
          frame.wheelDeg,
          frame.ballOrbitDeg,
          frame.ballRadiusT,
          frame.wheelOmega,
          frame.phase,
        );
      },
      onComplete: () => {
        setLanded(true);
        const result = spinRef.current;
        if (result !== null) {
          applyRestingPose(result, wheelRef.current, ballOrbitRef.current, ballRef.current);
        }
        notifyRouletteLand(wonRef.current);
        onSpinCompleteRef.current?.();
        spinToStartedRef.current = false;
        ballDropNotifiedRef.current = false;
      },
    };

    if (spin !== null && !spinToStartedRef.current) {
      const targetIndex = WHEEL_ORDER.indexOf(spin);
      if (targetIndex >= 0) {
        spinToStartedRef.current = true;
        if (!controller.isRunning()) {
          startRouletteWaitSpin();
          controller.spinWaiting(callbacks);
        }
        controller.spinTo(targetIndex, callbacks);
      }
      return undefined;
    }

    if (!controller.isRunning() && spin === null) {
      startRouletteWaitSpin();
      controller.spinWaiting(callbacks);
    }

    return undefined;
  }, [controller, isPlaying, spin]);

  // Green glow only after land — not mid-decel when result is already known
  const showWinGlow = landed || Boolean(!isPlaying && spin !== null && winIndex >= 0);

  return (
    <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
      {/* Fixed outer wooden bowl */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: WOOD_BOWL,
          boxShadow:
            "0 22px 50px rgba(0,0,0,0.65), inset 0 0 0 3px #ca8a04, inset 0 0 0 6px #451a03, inset 0 4px 12px rgba(255,255,255,0.08)",
        }}
      >
        {/* Brass track ring */}
        <div
          className="absolute rounded-full"
          style={{
            inset: 10,
            background:
              "radial-gradient(circle, transparent 58%, rgba(0,0,0,0.55) 59%, #78350f 62%, #ca8a04 64%, #fde68a 66%, #92400e 68%, #451a03 72%, transparent 73%)",
          }}
        />
        <GoldDeflectors />
      </div>

      {/* Rotating pocket ring */}
      <div
        ref={wheelRef}
        className={clsx("absolute rounded-full", showWinGlow && won && "ring-2 ring-emerald-400/50")}
        style={{
          width: ROTOR_SIZE,
          height: ROTOR_SIZE,
          left: ROTOR_INSET,
          top: ROTOR_INSET,
          transform: "rotate(0deg)",
          transition: "none",
          willChange: "transform",
          background: "radial-gradient(circle at 50% 42%, #2a1810, #120c06 78%)",
          boxShadow: "inset 0 3px 10px rgba(0,0,0,0.75), inset 0 -2px 6px rgba(255,255,255,0.05)",
          padding: 10,
        }}
      >
        <div
          className="relative h-full w-full rounded-full"
          style={{
            background: CONIC,
            boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.35), inset 0 0 0 4px rgba(212,175,55,0.25)",
          }}
        >
          <div className="absolute inset-0 rounded-full" style={{ background: FRETS }} />

          {showWinGlow && winIndex >= 0 && (
            <div
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(from ${-STEP / 2 + winIndex * STEP}deg, rgba(74,222,128,0.55) 0deg ${STEP * 0.82}deg, transparent ${STEP * 0.82}deg)`,
                boxShadow: "inset 0 0 12px rgba(74,222,128,0.35)",
              }}
            />
          )}

          {WHEEL_ORDER.map((value, index) => (
            <span
              key={value}
              className="absolute left-1/2 top-1/2 font-bold text-white"
              style={{
                fontSize: 11,
                lineHeight: 1,
                textShadow: "0 1px 2px rgba(0,0,0,0.85)",
                transform: `rotate(${index * STEP + STEP / 2}deg) translateY(-${ROTOR_RADIUS - 18}px) rotate(180deg)`,
                transformOrigin: "0 0",
                marginLeft: -5,
                marginTop: -6,
              }}
            >
              {value}
            </span>
          ))}
        </div>
      </div>

      {/* Ball */}
      <div
        ref={ballOrbitRef}
        className="pointer-events-none absolute inset-0 z-30"
        style={{ transform: "rotate(0deg)", transition: "none", willChange: "transform" }}
      >
        <span
          ref={ballRef}
          className="absolute left-1/2 top-1/2 block rounded-full"
          style={{
            width: 13,
            height: 13,
            marginLeft: -6.5,
            marginTop: -6.5,
            transform: `translateY(-${BALL_OUTER_RADIUS}px)`,
            transition: "none",
            background: "radial-gradient(circle at 32% 28%, #ffffff, #d1d5db 45%, #6b7280 90%)",
            boxShadow: "0 1px 3px rgba(0,0,0,0.5), 0 0 8px rgba(255,255,255,0.35), inset 0 -2px 4px rgba(60,60,60,0.4)",
          }}
        />
      </div>

      {/* Bowl highlight */}
      <div
        className="pointer-events-none absolute inset-0 z-20 rounded-full"
        style={{
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 28%, transparent 52%)",
        }}
      />

      {/* Fixed center turret */}
      <div className="pointer-events-none absolute inset-0 z-40 grid place-items-center">
        <CenterTurret />
      </div>
    </div>
  );
}
