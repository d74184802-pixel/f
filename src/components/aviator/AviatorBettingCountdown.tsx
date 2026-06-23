"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import { AviatorPlaneSvg } from "@/src/components/aviator/AviatorPlaneSvg";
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
    ? Math.min(1, Math.max(0, 1 - secondsLeft / AVIATOR_BETTING_SECONDS))
    : 0;

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/20">
        <motion.div
          className="flex flex-col items-center"
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
        >
          <AviatorPlaneSvg size={64} spinning className="-rotate-6" />
        </motion.div>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.35em] text-white/50">
          {isBetting ? "Waiting for next round" : "Starting soon"}
        </p>
        {isBetting && secondsLeft > 0 ? (
          <AnimatePresence mode="popLayout">
            <motion.p
              key={secondsLeft}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              className="mt-2 text-4xl font-black tabular-nums text-white"
            >
              {secondsLeft}
            </motion.p>
          </AnimatePresence>
        ) : null}
      </div>

      {isBetting ? (
        <div className="absolute inset-x-0 bottom-0 z-30 h-1 bg-white/10">
          <div
            className={clsx(
              "h-full transition-all duration-500 ease-linear",
              secondsLeft <= 3 ? "bg-amber-400" : "bg-emerald-500",
            )}
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      ) : null}
    </>
  );
}
