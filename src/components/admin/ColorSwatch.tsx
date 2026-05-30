"use client";

import clsx from "clsx";
import { COLOR_META } from "@/src/utils/constants";
import type { ColorChoice } from "@/src/types/game.types";

const SIZE_CLASS = {
  xs: "h-3 w-3",
  sm: "h-5 w-5",
  md: "h-7 w-7",
  lg: "h-9 w-9",
} as const;

export function apiColorToUi(color: string): ColorChoice {
  const value = color.toLowerCase();
  if (value === "green" || value === "violet") {
    return value;
  }
  return "red";
}

interface ColorSwatchProps {
  color: string | ColorChoice;
  size?: keyof typeof SIZE_CLASS;
  selected?: boolean;
  className?: string;
}

export function ColorSwatch({ color, size = "sm", selected, className }: ColorSwatchProps) {
  const ui = typeof color === "string" ? apiColorToUi(color) : color;
  const meta = COLOR_META[ui];

  return (
    <span
      className={clsx(
        "inline-block shrink-0 rounded-full bg-gradient-to-br shadow-sm",
        meta.className,
        SIZE_CLASS[size],
        selected && `ring-2 ring-white ${meta.glowClassName}`,
        className,
      )}
      title={meta.label}
      aria-label={meta.label}
    />
  );
}

interface ColorSwatchRowProps {
  colors: string[];
  size?: keyof typeof SIZE_CLASS;
  className?: string;
}

export function ColorSwatchRow({ colors, size = "sm", className }: ColorSwatchRowProps) {
  return (
    <div className={clsx("flex items-center gap-1", className)}>
      {colors.map((color, index) => (
        <ColorSwatch key={`${color}-${index}`} color={color} size={size} />
      ))}
    </div>
  );
}
