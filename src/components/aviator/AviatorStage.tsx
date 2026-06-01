"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { Plane } from "lucide-react";
import { formatMultiplier } from "@/src/utils/aviatorMath";
import type { AviatorPhase } from "@/src/types/aviator.types";

interface AviatorStageProps {
  multiplier: number;
  phase: AviatorPhase;
  isMocked?: boolean;
}

export function AviatorStage({ multiplier, phase, isMocked }: AviatorStageProps) {
  const isFlying = phase === "flying";
  const isCrashed = phase === "crashed";
  const display = formatMultiplier(multiplier).replace("x", "");

  return (
    <div
      className={clsx(
        "relative overflow-hidden rounded-2xl border p-4",
        isCrashed
          ? "border-red-400/40 bg-gradient-to-b from-red-500/20 to-slate-950/80"
          : "border-emerald-400/25 bg-gradient-to-b from-emerald-500/15 via-slate-900/40 to-slate-950/90",
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute -left-8 top-8 h-24 w-24 rounded-full bg-emerald-400/30 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-28 w-28 rounded-full bg-violet-500/25 blur-3xl" />
      </div>

      <div className="relative flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {isMocked ? "Demo mode" : "Live round"}
          </p>
          <p className="text-xs text-slate-500 capitalize">{phase}</p>
        </div>
        <motion.div
          animate={isFlying ? { x: [0, 6, 0], y: [0, -4, 0] } : { x: 0, y: 0 }}
          transition={{ repeat: isFlying ? Infinity : 0, duration: 1.2 }}
          className={clsx(
            "grid h-10 w-10 place-items-center rounded-xl",
            isCrashed ? "bg-red-500 text-white" : "bg-emerald-400 text-slate-950",
          )}
        >
          <Plane size={18} className={isCrashed ? "rotate-90" : "-rotate-12"} />
        </motion.div>
      </div>

      <div className="relative mt-6 text-center">
        <motion.p
          key={`${phase}-${display}`}
          initial={{ scale: 0.92, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          className={clsx(
            "text-5xl font-black tabular-nums tracking-tight",
            isCrashed ? "text-red-400" : isFlying ? "text-emerald-300" : "text-white",
          )}
        >
          {display}x
        </motion.p>
        <p className="mt-2 text-xs text-slate-400">
          {phase === "betting"
            ? "Place your bets before takeoff"
            : isCrashed
              ? "Flew away — round over"
              : "Cash out before the crash"}
        </p>
      </div>

      <div className="relative mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className={clsx("h-full rounded-full", isCrashed ? "bg-red-500" : "bg-emerald-400")}
          animate={{ width: `${Math.min(100, ((multiplier - 1) / 9) * 100)}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}
