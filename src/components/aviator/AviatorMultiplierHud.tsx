"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import { expSmooth, clampDt } from "@/src/utils/aviatorMotion";
import { formatLiveMultiplier } from "@/src/utils/aviatorMath";
import type { AviatorPhase } from "@/src/types/aviator.types";

interface AviatorMultiplierHudProps {
  targetMultiplier: number;
  phase: AviatorPhase;
}

export function AviatorMultiplierHud({ targetMultiplier, phase }: AviatorMultiplierHudProps) {
  const [display, setDisplay] = useState(1);
  const smoothRef = useRef(1);
  const lastTsRef = useRef(0);
  const targetRef = useRef(targetMultiplier);
  const phaseRef = useRef(phase);

  const isFlying = phase === "flying";
  const isCrashed = phase === "crashed";
  const isBetting = phase === "betting" || phase === "cooldown";

  useEffect(() => {
    targetRef.current = targetMultiplier;
    phaseRef.current = phase;
  }, [targetMultiplier, phase]);

  useEffect(() => {
    let frame = 0;

    const tick = (ts: number) => {
      const last = lastTsRef.current || ts;
      const dt = clampDt((ts - last) / 1000);
      lastTsRef.current = ts;

      const phaseNow = phaseRef.current;
      const target = targetRef.current;

      if (phaseNow === "betting" || phaseNow === "cooldown") {
        smoothRef.current = 1;
      } else if (phaseNow === "crashed") {
        smoothRef.current = target;
        setDisplay(target);
      } else {
        const speed = target > 10 ? 32 : target > 5 ? 24 : 18;
        smoothRef.current = expSmooth(smoothRef.current, target, dt, speed);
        setDisplay(smoothRef.current);
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  if (isBetting) {
    return null;
  }

  const text = formatLiveMultiplier(display);
  const fontSize =
    display >= 100
      ? "clamp(2.75rem,16vw,5rem)"
      : display >= 10
        ? "clamp(3rem,18vw,5.5rem)"
        : "clamp(3.25rem,20vw,6rem)";

  return (
    <div
      className={clsx(
        "pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4",
        isFlying && "items-start pt-[12%]",
      )}
    >
      <AnimatePresence mode="wait">
        {isCrashed ? (
          <motion.div
            key="crashed"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center text-center"
          >
            <p className="text-sm font-black uppercase tracking-[0.2em] text-red-500 sm:text-base">
              Flew away!
            </p>
            <p
              className="mt-1 font-black tabular-nums leading-none text-red-500"
              style={{
                fontSize,
                textShadow: "0 0 48px rgba(239,68,68,0.55)",
              }}
            >
              {text}x
            </p>
          </motion.div>
        ) : (
          <motion.p
            key="flying"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-black tabular-nums leading-none text-white"
            style={{
              fontSize,
              textShadow: "0 4px 32px rgba(0,0,0,0.65), 0 0 40px rgba(255,255,255,0.08)",
            }}
          >
            {text}x
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
