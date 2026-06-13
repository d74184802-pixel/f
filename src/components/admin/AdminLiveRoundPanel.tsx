"use client";

import { useEffect, useState } from "react";
import { Clock, Radio, RefreshCw } from "lucide-react";
import { getCurrentRoundApi } from "@/src/api/results.api";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import { useGameStore } from "@/src/store/useGameStore";
import { ROUND_DURATION_SECONDS } from "@/src/utils/constants";
import { formatRoundLabel } from "@/src/utils/round";

interface AdminLiveRoundPanelProps {
  isConnected: boolean;
}

export function AdminLiveRoundPanel({ isConnected }: AdminLiveRoundPanelProps) {
  const round = useGameStore((state) => state.currentRound);
  const serverTimer = useGameStore((state) => state.timer);
  const [isBootstrapping, setIsBootstrapping] = useState(() => !round);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (round) {
      setIsBootstrapping(false);
    }
  }, [round]);

  useEffect(() => {
    if (useGameStore.getState().currentRound) {
      return;
    }

    let cancelled = false;

    void getCurrentRoundApi()
      .then((nextRound) => {
        if (!cancelled) {
          useGameStore.getState().syncRound(nextRound);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) {
          setIsBootstrapping(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshRound = async (): Promise<void> => {
    setIsRefreshing(true);
    try {
      const nextRound = await getCurrentRoundApi();
      useGameStore.getState().syncRound(nextRound);
    } finally {
      setIsRefreshing(false);
    }
  };

  const secondsLeft = Math.max(0, serverTimer);
  const progress = secondsLeft / ROUND_DURATION_SECONDS;
  const phaseLabel =
    round?.phase === "locked" ? "Locked" : round?.phase === "result" ? "Result" : "Betting open";

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/40 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/80">Live period</p>
          <h2 className="mt-0.5 truncate text-base font-black">{formatRoundLabel(round) || "Loading…"}</h2>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-9 w-9 p-0"
          isLoading={isRefreshing}
          onClick={() => void refreshRound()}
          aria-label="Refresh round"
        >
          <RefreshCw size={16} />
        </Button>
      </div>

      {isBootstrapping && !round ? (
        <div className="flex justify-center py-6">
          <Loader />
        </div>
      ) : (
        <div className="grid grid-cols-[auto_1fr] items-center gap-4">
          <div className="relative grid h-20 w-20 place-items-center">
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="rgb(52,211,153)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 34}`}
                strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress)}`}
              />
            </svg>
            <div className="text-center">
              <p className="text-2xl font-black leading-none">{secondsLeft}</p>
              <p className="text-[10px] text-slate-400">sec</p>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-slate-300">
              <Clock size={14} className="text-emerald-300" />
              <span>Phase: {phaseLabel}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Radio size={14} className={isConnected ? "text-emerald-300" : "text-red-300"} />
              <span>Socket: {isConnected ? "Connected" : "Offline"}</span>
            </div>
            <p className="text-[10px] text-slate-500">~{ROUND_DURATION_SECONDS}s rounds via socket</p>
          </div>
        </div>
      )}
    </section>
  );
}

