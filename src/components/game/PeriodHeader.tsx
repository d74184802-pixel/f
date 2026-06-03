"use client";

import { CountdownDigits } from "@/src/components/game/CountdownDigits";
import { formatRoundLabel } from "@/src/utils/round";
import type { GameRound } from "@/src/types/game.types";

interface PeriodHeaderProps {
  currentRound: GameRound | null;
  secondsLeft: number;
  isLocked?: boolean;
}

export function PeriodHeader({ currentRound, secondsLeft, isLocked }: PeriodHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-3 py-3 dark:border-white/10">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Period</p>
        <p className="mt-0.5 text-lg font-bold tabular-nums tracking-tight text-slate-950 dark:text-white">
          {formatRoundLabel(currentRound)}
        </p>
      </div>

      <div className="text-right">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Count Down</p>
        <div className="mt-1 flex justify-end">
          <CountdownDigits secondsLeft={secondsLeft} locked={isLocked} />
        </div>
      </div>
    </header>
  );
}
