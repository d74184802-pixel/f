"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { expSmooth, clampDt } from "@/src/utils/aviatorMotion";
import type { AviatorPhase } from "@/src/types/aviator.types";

interface AviatorMultiplierHudProps {
  targetMultiplier: number;
  phase: AviatorPhase;
}

export function AviatorMultiplierHud({ targetMultiplier, phase }: AviatorMultiplierHudProps) {
  const [display, setDisplay] = useState(1);
  const smoothRef = useRef(1);
  const lastTsRef = useRef(0);

  const isFlying = phase === "flying";
  const isCrashed = phase === "crashed";
  const isBetting = phase === "betting" || phase === "cooldown";

  useEffect(() => {
    if (isBetting) {
      smoothRef.current = 1;
      setDisplay(1);
    }
  }, [isBetting]);

  useEffect(() => {
    if (isCrashed) {
      smoothRef.current = targetMultiplier;
      setDisplay(targetMultiplier);
    }
  }, [isCrashed, targetMultiplier]);

  useEffect(() => {
    let frame = 0;

    const tick = (ts: number) => {
      const last = lastTsRef.current || ts;
      const dt = clampDt((ts - last) / 1000);
      lastTsRef.current = ts;

      const speed = isFlying ? 18 : 24;
      smoothRef.current = expSmooth(smoothRef.current, targetMultiplier, dt, speed);
      const rounded = Math.floor(smoothRef.current * 100) / 100;
      setDisplay(rounded);

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [targetMultiplier, isFlying]);

  const text = display.toFixed(2);

  return (
    <div
      className={clsx(
        "pointer-events-none absolute inset-x-0 z-10 flex flex-col items-center px-2 transition-[top] duration-500 ease-out",
        isFlying ? "top-[12%]" : "top-1/2 -translate-y-1/2",
      )}
    >
      <p
        className={clsx(
          "max-w-full truncate font-black tabular-nums tracking-tight transition-colors duration-300",
          "drop-shadow-[0_2px_28px_rgba(0,0,0,0.95)]",
          isFlying
            ? "text-[clamp(2rem,9vw,3rem)]"
            : "text-[clamp(2.25rem,11vw,3.5rem)]",
          isCrashed ? "text-red-400" : "text-white",
        )}
      >
        {text}
        <span className="ml-0.5 text-[0.55em] font-bold text-white/55">x</span>
      </p>
      <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/30">
        {isBetting ? "Place your bets" : isCrashed ? "Flew away" : isFlying ? "Cash out anytime" : "Round ended"}
      </p>
    </div>
  );
}
