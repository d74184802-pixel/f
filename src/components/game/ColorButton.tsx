"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { Rocket } from "lucide-react";
import { COLOR_META } from "@/src/utils/constants";
import type { ColorChoice } from "@/src/types/game.types";

interface ColorButtonProps {
  color: ColorChoice;
  isSelected: boolean;
  disabled?: boolean;
  onSelect: (color: ColorChoice) => void;
}

export function ColorButton({
  color,
  isSelected,
  disabled,
  onSelect,
}: ColorButtonProps) {
  const meta = COLOR_META[color];

  return (
    <div className="flex flex-1 flex-col items-center gap-1">
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        disabled={disabled}
        onClick={() => onSelect(color)}
        className={clsx(
          "relative flex min-h-[40px] w-full flex-col items-center justify-center gap-0.5 overflow-hidden rounded-xl bg-gradient-to-br px-2 py-1 text-white shadow-md transition disabled:cursor-not-allowed disabled:opacity-50",
          meta.className,
          isSelected
            ? `ring-2 ring-white/90 ring-offset-2 ring-offset-transparent ${meta.glowClassName}`
            : "",
        )}
      >
        <span className="absolute right-2 top-2 h-10 w-10 rounded-full bg-white/20 blur-xl" />
        {/* <Rocket size={16} className="relative opacity-90" strokeWidth={2.25} /> */}
        <span className="relative text-center text-sm font-bold leading-tight">
          {meta.joinLabel}
        </span>
      </motion.button>
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        {meta.oddsLabel}
      </p>
    </div>
  );
}
