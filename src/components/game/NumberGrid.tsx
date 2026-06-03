"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { NUMBER_ODDS_LABEL, PARITY_NUMBER_ROWS } from "@/src/utils/constants";
import type { NumberChoice } from "@/src/types/game.types";

interface NumberGridProps {
  selectedNumber: NumberChoice | null;
  disabled?: boolean;
  onSelect: (number: NumberChoice) => void;
}

export function NumberGrid({ selectedNumber, disabled, onSelect }: NumberGridProps) {
  return (
    <section className="border-t border-slate-200 px-3 py-3 dark:border-white/10">
      <div className="space-y-2">
        {PARITY_NUMBER_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="grid grid-cols-5 gap-1.5">
            {row.map((number) => {
              const isSelected = selectedNumber === number;

              return (
                <motion.button
                  key={number}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  disabled={disabled}
                  onClick={() => onSelect(number)}
                  className={clsx(
                    "min-h-11 rounded-xl border text-base font-black tabular-nums transition disabled:cursor-not-allowed disabled:opacity-45",
                    isSelected
                      ? "border-violet-200 bg-violet-400 text-slate-950 shadow-[0_0_18px_rgba(167,139,250,0.28)] dark:border-violet-300/40"
                      : "border-slate-200 bg-white text-slate-950 shadow-sm dark:border-white/10 dark:bg-white/[0.06] dark:text-white",
                  )}
                >
                  {number}
                </motion.button>
              );
            })}
          </div>
        ))}
      </div>

      <p className="mt-2 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
        {NUMBER_ODDS_LABEL}
      </p>
    </section>
  );
}
