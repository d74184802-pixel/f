"use client";

import clsx from "clsx";
import { formatMultiplier } from "@/src/utils/aviatorMath";
import type { AviatorCrashHistoryItem } from "@/src/types/aviator.types";

interface AviatorCrashHistoryProps {
  items: AviatorCrashHistoryItem[];
}

export function AviatorCrashHistory({ items }: AviatorCrashHistoryProps) {
  if (items.length === 0) {
    return <p className="text-xs text-slate-400">Crash history will appear after rounds complete.</p>;
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item.roundId}
          className={clsx(
            "rounded-lg px-2 py-1 text-xs font-bold tabular-nums",
            item.crashPoint < 2
              ? "bg-violet-500/20 text-violet-200"
              : item.crashPoint < 5
                ? "bg-emerald-500/20 text-emerald-200"
                : "bg-amber-500/20 text-amber-200",
          )}
          title={item.roundId}
        >
          {formatMultiplier(item.crashPoint)}
        </span>
      ))}
    </div>
  );
}
