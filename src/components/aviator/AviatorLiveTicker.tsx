"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { useAviatorStore } from "@/src/store/useAviatorStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { formatMultiplier } from "@/src/utils/aviatorMath";

export function AviatorLiveTicker() {
  const items = useAviatorStore((state) => state.liveCashouts);
  const phase = useAviatorStore((state) => state.round?.phase ?? "betting");
  const scrollRef = useRef<HTMLDivElement>(null);
  const latestIdRef = useRef<string | null>(null);

  useEffect(() => {
    const latestId = items[0]?.id ?? null;
    if (latestId && latestId !== latestIdRef.current) {
      scrollRef.current?.scrollTo({ left: 0, behavior: "smooth" });
    }
    latestIdRef.current = latestId;
  }, [items]);

  const showEmpty = phase === "flying" && items.length === 0;
  if (!showEmpty && items.length === 0) {
    return null;
  }

  return (
    <div className="shrink-0 overflow-hidden border-b border-white/[0.06] bg-[#101018]/90 px-2 py-1.5">
      {/* <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">Live cashouts</span>
        {phase === "flying" ? (
          <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-400/80">
            <span className="size-1.5 rounded-full bg-emerald-400 soft-pulse" />
            Live
          </span>
        ) : null}
      </div> */}

      <div ref={scrollRef} className="flex gap-2 overflow-x-auto scrollbar-none">
        {showEmpty ? (
          <span className="shrink-0 px-1 py-1 text-[10px] text-white/30">Waiting for players to cash out…</span>
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {items.slice(0, 15).map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: -20, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ type: "spring", stiffness: 440, damping: 30 }}
                className={clsx(
                  "flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[10px]",
                  index === 0
                    ? "bg-emerald-500/10 ring-1 ring-emerald-400/20"
                    : "bg-white/[0.04]",
                )}
              >
                <span className="max-w-[4.5rem] truncate font-medium text-white/55">{item.player}</span>
                <span className="font-bold text-emerald-400">{formatMultiplier(item.multiplier)}</span>
                <span className="font-semibold tabular-nums text-white/75">{formatCurrency(item.winAmount)}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
