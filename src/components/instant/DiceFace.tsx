"use client";

import clsx from "clsx";

const DOT_POSITIONS: Record<number, string[]> = {
  1: ["center"],
  2: ["top-left", "bottom-right"],
  3: ["top-left", "center", "bottom-right"],
  4: ["top-left", "top-right", "bottom-left", "bottom-right"],
  5: ["top-left", "top-right", "center", "bottom-left", "bottom-right"],
  6: ["top-left", "top-right", "mid-left", "mid-right", "bottom-left", "bottom-right"],
};

const POSITION_CLASS: Record<string, string> = {
  "top-left": "left-2 top-2",
  "top-right": "right-2 top-2",
  "mid-left": "left-2 top-1/2 -translate-y-1/2",
  "mid-right": "right-2 top-1/2 -translate-y-1/2",
  center: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
  "bottom-left": "bottom-2 left-2",
  "bottom-right": "bottom-2 right-2",
};

interface DiceFaceProps {
  value: number | "?";
  className?: string;
  animate?: "shake" | "land" | null;
}

export function DiceFace({ value, className, animate }: DiceFaceProps) {
  const dots = typeof value === "number" ? DOT_POSITIONS[value] ?? [] : [];

  return (
    <div
      className={clsx(
        "relative h-24 w-24 rounded-2xl border-2 border-white/30 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.35)]",
        animate === "shake" && "instant-dice-shake",
        animate === "land" && "instant-dice-land",
        className,
      )}
    >
      {value === "?" ? (
        <span className="grid h-full place-items-center text-3xl font-black text-slate-400">?</span>
      ) : (
        dots.map((position) => (
          <span key={position} className={clsx("absolute h-3 w-3 rounded-full bg-slate-900", POSITION_CLASS[position])} />
        ))
      )}
    </div>
  );
}
