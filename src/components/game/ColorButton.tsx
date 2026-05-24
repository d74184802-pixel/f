"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { COLOR_META } from "@/src/utils/constants";
import type { ColorChoice } from "@/src/types/game.types";

interface ColorButtonProps {
  color: ColorChoice;
  isSelected: boolean;
  disabled?: boolean;
  onSelect: (color: ColorChoice) => void;
}

export function ColorButton({ color, isSelected, disabled, onSelect }: ColorButtonProps) {
  const meta = COLOR_META[color];

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      disabled={disabled}
      onClick={() => onSelect(color)}
      className={clsx(
        "relative min-h-12 flex-1 overflow-hidden rounded-xl bg-gradient-to-br p-2 text-left transition disabled:cursor-not-allowed disabled:opacity-50",
        meta.className,
        isSelected ? `ring-2 ring-white ${meta.glowClassName}` : "shadow-md",
      )}
    >
      <span className="absolute right-3 top-3 h-12 w-12 rounded-full bg-white/20 blur-xl" />
      {/* <span className="relative block text-lg font-black text-white">{meta.label}</span> */}
      <span className="relative mt-2 block text-sm font-semibold text-white/80">{meta.multiplier}x payout</span>
      {isSelected ? (
        <motion.span
          layoutId="selected-color"
          className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1 text-xs font-black text-slate-950"
        >
          Selected
        </motion.span>
      ) : null}
    </motion.button>
  );
}
