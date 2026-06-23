"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import { AVIATOR_BETTING_SECONDS } from "@/src/utils/aviator.constants";
import type { AviatorPhase } from "@/src/types/aviator.types";

interface AviatorBettingCountdownProps {
  phase: AviatorPhase;
  secondsLeft: number;
}

export function AviatorBettingCountdown({ phase, secondsLeft }: AviatorBettingCountdownProps) {
  const isBetting = phase === "betting";
  const isCooldown = phase === "cooldown";

  if (!isBetting && !isCooldown) {
    return null;
  }

  const progress = isBetting
    ? Math.min(1, Math.max(0, secondsLeft / AVIATOR_BETTING_SECONDS))
    : 0;
  const urgent = isBetting && secondsLeft > 0 && secondsLeft <= 3;
  const ringColor = urgent ? "#fbbf24" : "#34d399";

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.15)_0%,rgba(0,0,0,0.55)_100%)]" />

      <div className="relative flex flex-col items-center px-4 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.4em] text-white/45">
          {isBetting ? "Place your bets" : "Next round"}
        </p>

        {isBetting ? (
          <div className="relative mt-5 grid h-[8.5rem] w-[8.5rem] place-items-center sm:h-[9.5rem] sm:w-[9.5rem]">
            <svg
              className="absolute inset-0 -rotate-90"
              viewBox="0 0 120 120"
              aria-hidden
            >
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="5"
              />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke={ringColor}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={`${2 * Math.PI * 52 * (1 - progress)}`}
                className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
                style={{
                  filter: urgent
                    ? "drop-shadow(0 0 12px rgba(251,191,36,0.55))"
                    : "drop-shadow(0 0 10px rgba(52,211,153,0.35))",
                }}
              />
            </svg>

            <div
              className={clsx(
                "absolute inset-4 rounded-full border border-white/10 bg-black/35 backdrop-blur-sm",
                urgent && "animate-pulse border-amber-400/30",
              )}
            />

            <AnimatePresence mode="popLayout">
              <motion.span
                key={secondsLeft}
                initial={{ scale: 0.65, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.15, opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                className={clsx(
                  "relative text-[clamp(3rem,14vw,4.5rem)] font-black leading-none tabular-nums",
                  urgent ? "text-amber-300" : "text-white",
                )}
              >
                {Math.max(0, secondsLeft)}
              </motion.span>
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            className="mt-5 flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-black/35 backdrop-blur-sm"
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
          >
            <span className="h-8 w-8 rounded-full border-2 border-emerald-400/30 border-t-emerald-400" />
          </motion.div>
        )}

        <p className="mt-5 max-w-[14rem] text-sm font-medium text-white/50">
          {isBetting
            ? secondsLeft > 0
              ? "Round starts when the timer hits zero"
              : "Taking off…"
            : "Preparing the next flight"}
        </p>
      </div>
    </div>
  );
}
