"use client";

import clsx from "clsx";
import { formatMultiplier } from "@/src/utils/aviatorMath";
import { crashHistoryPillTone } from "@/src/utils/aviatorGraph";
import type { AviatorCrashHistoryItem } from "@/src/types/aviator.types";

/** Spribe-style crash history colors */
const toneClasses = {
  low: "text-sky-400",
  mid: "text-violet-400",
  high: "text-fuchsia-400",
} as const;

interface AviatorHistoryStripProps {
  items: AviatorCrashHistoryItem[];
}

export function AviatorHistoryStrip({ items }: AviatorHistoryStripProps) {
  return (
    <div className="relative flex shrink-0 items-center gap-1 border-b border-white/[0.06] bg-[#0b0b12]/95 px-2 py-2">
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto scrollbar-none">
        {items.length === 0 ? (
          <span className="shrink-0 px-1 text-[11px] font-semibold text-white/30">—</span>
        ) : (
          items.map((item) => {
            const tone = crashHistoryPillTone(item.crashPoint);
            return (
              <span
                key={item.roundId}
                className={clsx(
                  "shrink-0 text-[13px] font-bold tabular-nums",
                  toneClasses[tone],
                )}
                title={item.roundId}
              >
                {formatMultiplier(item.crashPoint)}
              </span>
            );
          })
        )}
      </div>
      <span className="shrink-0 rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/40">
        History
      </span>
    </div>
  );
}
