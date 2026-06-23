"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";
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

  if (isBetting) {
    return null;
  }

  const text = display.toFixed(2);

  return (
    <div
      className={clsx(
        "pointer-events-none absolute inset-x-0 z-20 flex flex-col items-center px-2",
        isFlying ? "top-[10%]" : "top-1/2 -translate-y-1/2",
      )}
    >
      <AnimatePresence mode="wait">
        {isCrashed ? (
          <motion.div
            key="crashed"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-red-300/80">
              Flew away
            </p>
            <p className="mt-2 text-[clamp(2.5rem,12vw,4rem)] font-black tabular-nums tracking-tight text-red-400 drop-shadow-[0_0_40px_rgba(248,113,113,0.45)]">
              {text}
              <span className="ml-1 text-[0.45em] font-bold text-red-300/60">x</span>
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="flying"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <p
              className={clsx(
                "max-w-full truncate font-black tabular-nums tracking-tight text-white",
                "text-[clamp(2.5rem,12vw,4.25rem)]",
                "drop-shadow-[0_4px_32px_rgba(0,0,0,0.9)]",
              )}
              style={{
                textShadow: isFlying
                  ? "0 0 28px rgba(52,211,153,0.35), 0 2px 8px rgba(0,0,0,0.8)"
                  : undefined,
              }}
            >
              {text}
              <span className="ml-0.5 text-[0.5em] font-bold text-emerald-300/70">x</span>
            </p>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/35">
              Cash out anytime
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
