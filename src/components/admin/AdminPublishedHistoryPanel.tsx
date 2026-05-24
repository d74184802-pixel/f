"use client";

import { useCallback, useEffect, useState } from "react";
import { History } from "lucide-react";
import { getResultsHistoryApi } from "@/src/api/results.api";
import { formatQueueColors } from "@/src/api/admin.api";
import { Loader } from "@/src/components/common/Loader";
import { useAdminStore } from "@/src/store/useAdminStore";
import { formatRoundLabel } from "@/src/utils/round";
import type { GameResult } from "@/src/types/game.types";

export function AdminPublishedHistoryPanel() {
  const historyRefreshKey = useAdminStore((state) => state.historyRefreshKey);
  const [history, setHistory] = useState<GameResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const items = await getResultsHistoryApi(20);
      setHistory(items);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Failed to load history");
      if (!silent) {
        setHistory([]);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadHistory(false);
  }, [loadHistory]);

  useEffect(() => {
    if (historyRefreshKey === 0) {
      return;
    }
    void loadHistory(true);
  }, [historyRefreshKey, loadHistory]);

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="text-sky-300" size={18} />
          <div>
            <h2 className="text-lg font-black">Published history</h2>
            <p className="text-xs text-slate-400">Last 20 completed rounds from the database</p>
          </div>
        </div>
        <button type="button" onClick={() => void loadHistory()} className="text-xs font-semibold text-emerald-300">
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader />
        </div>
      ) : null}

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      {!isLoading && !error && history.length === 0 ? (
        <p className="text-sm text-slate-400">No published results yet.</p>
      ) : null}

      <div className="max-h-72 space-y-2 overflow-y-auto">
        {history.map((item) => (
          <div key={`${item.roundId}-${item.settledAt}`} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{formatRoundLabel({ roundId: item.roundId })}</p>
              <p className="text-[10px] text-slate-500">{new Date(item.settledAt).toLocaleString()}</p>
            </div>
            <p className="shrink-0 text-xl font-black">{item.number}</p>
            <p className="hidden shrink-0 text-xs text-slate-400 sm:block">
              {formatQueueColors(item.colors.map((color) => color.toUpperCase()))}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

