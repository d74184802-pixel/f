"use client";

import { useRef } from "react";
import clsx from "clsx";
import { History } from "lucide-react";
import { formatMultiplier } from "@/src/utils/aviatorMath";
import { crashHistoryPillTone } from "@/src/utils/aviatorGraph";
import type { AviatorCrashHistoryItem } from "@/src/types/aviator.types";

const toneClasses = {
  low: "bg-sky-500/25 text-sky-200 border-sky-400/30",
  mid: "bg-violet-500/30 text-violet-100 border-violet-400/35",
  high: "bg-fuchsia-500/25 text-fuchsia-100 border-fuchsia-400/35",
} as const;

interface AviatorHistoryStripProps {
  items: AviatorCrashHistoryItem[];
  onOpenHistory?: () => void;
}

export function AviatorHistoryStrip({ items, onOpenHistory }: AviatorHistoryStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative flex items-center gap-2 border-b border-white/[0.06] bg-[#08080a]/95 px-2.5 py-2 backdrop-blur-sm">
      <div
        ref={scrollRef}
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scrollbar-none"
      >
        {items.length === 0 ? (
          <span className="shrink-0 px-2 text-[11px] text-white/35">Waiting for rounds…</span>
        ) : (
          items.map((item) => {
            const tone = crashHistoryPillTone(item.crashPoint);
            return (
              <span
                key={item.roundId}
                className={clsx(
                  "shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold tabular-nums shadow-sm",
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
      <button
        type="button"
        onClick={onOpenHistory}
        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/[0.08] hover:text-white"
        aria-label="Bet history"
      >
        <History size={16} />
      </button>
    </div>
  );
}
