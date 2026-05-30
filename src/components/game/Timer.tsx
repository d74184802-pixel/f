"use client";

import { motion } from "framer-motion";

interface TimerProps {
  secondsLeft: number;
  progress: number;
  lockedSeconds: number;
}

export function Timer({ secondsLeft, progress, lockedSeconds }: TimerProps) {
  const circumference = 2 * Math.PI * 44;
  const isLocked = secondsLeft <= lockedSeconds;
  const safeProgress = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const dashOffset = circumference * (1 - safeProgress);

  return (
    <div className="relative grid h-28 w-28 place-items-center">
      <svg className="-rotate-90" width="112" height="112" viewBox="0 0 128 128" aria-hidden="true">
        <circle cx="64" cy="64" r="44" stroke="rgba(255,255,255,0.1)" strokeWidth="10" fill="none" />
        <motion.circle
          cx="64"
          cy="64"
          r="44"
          stroke={isLocked ? "#f87171" : "#34d399"}
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-black tabular-nums">{secondsLeft}</p>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{isLocked ? "Locked" : "Seconds"}</p>
      </div>
    </div>
  );
}
