"use client";

import { motion } from "framer-motion";
import clsx from "clsx";

import { NUMBER_CHOICES } from "@/src/utils/constants";

import type { NumberChoice } from "@/src/types/game.types";

interface NumberGridProps {
  selectedNumber: NumberChoice | null;
  disabled?: boolean;
  onSelect: (number: NumberChoice) => void;
}

export function NumberGrid({
  selectedNumber,
  disabled,
  onSelect,
}: NumberGridProps) {
  return (
    <section className="glass-card rounded-xl p-2.5">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-black">
            Pick Number
          </h2>

          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            Exact match pays 9x
          </p>
        </div>

        <span className="rounded-full border border-violet-400/25 bg-violet-400/10 px-2 py-0.5 text-[10px] font-bold text-violet-700 dark:border-violet-300/20 dark:text-violet-200">
          0-9
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {NUMBER_CHOICES.map((number) => {
          const isSelected =
            selectedNumber === number;

          return (
            <motion.button
              key={number}
              type="button"
              whileTap={{ scale: 0.92 }}
              disabled={disabled}
              onClick={() => onSelect(number)}
              className={clsx(
                "relative min-h-11 rounded-xl border text-base font-black tabular-nums shadow-sm transition disabled:cursor-not-allowed disabled:opacity-45",
                isSelected
                  ? "border-violet-200 bg-violet-400 text-slate-950 shadow-[0_0_18px_rgba(167,139,250,0.28)]"
                  : "border-slate-200 bg-white text-slate-950 dark:border-white/10 dark:bg-white/[0.06] dark:text-white",
              )}
            >
              {number}
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}