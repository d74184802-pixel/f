"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";
import { Loader } from "@/src/components/common/Loader";
import { useGameStore } from "@/src/store/useGameStore";
import { COLOR_META } from "@/src/utils/constants";
import { formatRoundLabel } from "@/src/utils/round";

interface ColorRoundResultsListProps {
  compact?: boolean;
  title?: string;
  className?: string;
}

export function ColorRoundResultsList({
  compact = false,
  title = "History",
  className,
}: ColorRoundResultsListProps) {
  const results = useGameStore((state) => state.results);
  const hydrateResults = useGameStore((state) => state.hydrateResults);
  const loadMoreResults = useGameStore((state) => state.loadMoreResults);
  const hasMoreResults = useGameStore((state) => state.hasMoreResults);
  const isLoadingResults = useGameStore((state) => state.isLoadingResults);
  const isLoadingMoreResults = useGameStore((state) => state.isLoadingMoreResults);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void hydrateResults().catch(() => undefined);
  }, [hydrateResults]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMoreResults().catch(() => undefined);
        }
      },
      { rootMargin: "120px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMoreResults, results.length, hasMoreResults]);

  return (
    <section id="round-history" className={clsx("border-t border-slate-200 dark:border-white/10", className)}>
      <div className="border-b border-slate-200 bg-slate-100/80 px-3 py-2 text-center dark:border-white/10 dark:bg-white/[0.04]">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h2>
      </div>

      <div className="px-3 py-3">
        {isLoadingResults && results.length === 0 ? (
          <div className="flex justify-center py-6">
            <Loader />
          </div>
        ) : null}

        <div className={clsx("flex flex-col", compact ? "gap-1.5" : "gap-2")}>
          {results.length === 0 && !isLoadingResults ? (
            <p className="text-xs text-slate-400">Results appear after color rounds complete.</p>
          ) : null}
          {results.map((result) => {
            const displayColor = result.color;
            return (
              <div
                key={`${result.roundNumber ?? result.roundId}`}
                className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-950 dark:text-white">
                    {formatRoundLabel({ roundId: result.roundId })}
                  </p>
                  <span
                    className={`rounded-full bg-gradient-to-r px-3 py-1 text-sm font-black ${COLOR_META[displayColor].className}`}
                  >
                    {result.number}
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-slate-400">
                  <span className="font-semibold">{COLOR_META[displayColor].label}</span> ·{" "}
                  {new Date(result.settledAt).toLocaleString()}
                </p>
              </div>
            );
          })}
        </div>

        {hasMoreResults ? (
          <div ref={loadMoreRef} className="flex justify-center py-4">
            {isLoadingMoreResults ? <Loader /> : <p className="text-[10px] text-slate-500">Scroll for more</p>}
          </div>
        ) : results.length > 0 ? (
          <p className="pt-2 text-center text-[10px] text-slate-500">
            {results.length >= 100 ? "Showing latest 100 rounds" : "All recent rounds loaded"}
          </p>
        ) : null}
      </div>
    </section>
  );
}
