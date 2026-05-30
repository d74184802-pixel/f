"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { getResultsHistoryApi } from "@/src/api/results.api";
import { ColorSwatchRow } from "@/src/components/admin/ColorSwatch";
import { Loader } from "@/src/components/common/Loader";
import { routes } from "@/src/config/routes";
import { useAdminStore } from "@/src/store/useAdminStore";
import { formatRoundLabel } from "@/src/utils/round";
import type { GameResult } from "@/src/types/game.types";

interface AdminPublishedHistoryPanelProps {
  limit?: number;
}

export function AdminPublishedHistoryPanel({ limit = 20 }: AdminPublishedHistoryPanelProps) {
  const historyRefreshKey = useAdminStore((state) => state.historyRefreshKey);
  const [history, setHistory] = useState<GameResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(
    async (silent = false) => {
      if (!silent) {
        setIsLoading(true);
      }
      setError(null);
      try {
        const items = await getResultsHistoryApi(limit);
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
    },
    [limit],
  );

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
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="text-sky-300" size={16} />
          <h2 className="text-base font-black">Recent results</h2>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button type="button" onClick={() => void loadHistory()} className="font-semibold text-emerald-300">
            Refresh
          </button>
          <Link href={routes.adminResults} className="text-slate-400 hover:text-slate-200">
            Queue →
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-6">
          <Loader />
        </div>
      ) : null}

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      {!isLoading && !error && history.length === 0 ? (
        <p className="text-sm text-slate-400">No published results yet.</p>
      ) : null}

      <div className="max-h-56 space-y-1.5 overflow-y-auto">
        {history.map((item) => (
          <div
            key={`${item.roundId}-${item.settledAt}`}
            className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/40 px-2.5 py-2"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold">{formatRoundLabel({ roundId: item.roundId })}</p>
              <p className="text-[10px] text-slate-500">{new Date(item.settledAt).toLocaleString()}</p>
            </div>
            <p className="text-lg font-black">{item.number}</p>
            <ColorSwatchRow
              colors={item.colors.map((color) => color.toUpperCase())}
              size="xs"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
