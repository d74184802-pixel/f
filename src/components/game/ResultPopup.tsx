"use client";

import { AnimatePresence, motion } from "framer-motion";
import { COLOR_META } from "@/src/utils/constants";
import { getDisplayColorForNumber } from "@/src/utils/payout";
import { formatRoundLabel } from "@/src/utils/round";
import type { GameResult } from "@/src/types/game.types";

interface ResultPopupProps {
  result: GameResult | null;
  outcome: "won" | "lost" | null;
  onDone: () => void;
}

const confetti = Array.from({ length: 16 }, (_, index) => index);

export function ResultPopup({ result, outcome, onDone }: ResultPopupProps) {
  const displayColor = result ? getDisplayColorForNumber(result.number) : null;

  return (
    <AnimatePresence>
      {result && outcome ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDone}
        >
          <motion.div
            className="glass-card relative w-full max-w-[420px] overflow-hidden rounded-t-2xl p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center"
            initial={{ opacity: 0, y: 90 }}
            animate={outcome === "won" ? { opacity: 1, y: 0 } : { opacity: 1, y: 0, x: [0, -8, 8, -4, 4, 0] }}
            exit={{ opacity: 0, y: 90 }}
          >
            {outcome === "won"
              ? confetti.map((item) => (
                  <motion.span
                    key={item}
                    className="absolute h-2 w-2 rounded-sm bg-emerald-300"
                    initial={{ left: "50%", top: "35%", opacity: 1 }}
                    animate={{
                      x: Math.cos(item) * 160,
                      y: Math.sin(item * 1.7) * 160,
                      rotate: item * 45,
                      opacity: 0,
                    }}
                    transition={{ duration: 1.1, delay: item * 0.02 }}
                  />
                ))
              : null}
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Round Result</p>
            <div
              className={`mx-auto my-5 grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br ${COLOR_META[displayColor ?? result.color].className}`}
            >
              <span className="text-4xl font-black">{result.number}</span>
            </div>
            <h2 className="text-3xl font-black">{outcome === "won" ? "You Won" : "Missed It"}</h2>
            <p className="mt-2 text-sm capitalize text-slate-300">
              {COLOR_META[displayColor ?? result.color].label} result on round{" "}
              {formatRoundLabel({ roundId: result.roundId })}.
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
