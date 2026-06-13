"use client";

import clsx from "clsx";
import { Clock, RefreshCw } from "lucide-react";
import { AdminColorChips } from "@/src/components/admin/AdminColorChips";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import { useAdminStore } from "@/src/store/useAdminStore";
import { useGameStore } from "@/src/store/useGameStore";
import { COLOR_META } from "@/src/utils/constants";
import { formatRoundLabel } from "@/src/utils/round";
import { apiColorToUi, outcomeColorsFromApi, type ApiColor } from "@/src/utils/adminQueue";
import type { QueueOutcome } from "@/src/types/admin.types";

function colorLabelLine(colors: ApiColor[]): string {
  return colors
    .map((color) => COLOR_META[apiColorToUi(color)].label)
    .join(" + ");
}

function CompactOutcome({
  outcome,
  variant,
  position,
}: {
  outcome: QueueOutcome;
  variant: "current" | "upcoming";
  position?: number;
}) {
  const colors = outcomeColorsFromApi(outcome);
  const isCurrent = variant === "current";

  return (
    <div
      className={clsx(
        "flex items-center gap-2.5 rounded-xl border px-3 py-2",
        isCurrent
          ? "border-amber-400/40 bg-amber-400/10"
          : "shrink-0 border-white/10 bg-slate-950/50",
      )}
    >
      {position != null ? (
        <span className="w-5 text-center text-[10px] font-bold text-slate-500">{position}</span>
      ) : null}
      <span
        className={clsx(
          "font-black tabular-nums leading-none text-white",
          isCurrent ? "text-3xl" : "text-xl",
        )}
      >
        {outcome.number}
      </span>
      <div className="min-w-0">
        <AdminColorChips colors={colors} size="xs" />
        <p className="mt-0.5 truncate text-[10px] font-medium text-slate-400">{colorLabelLine(colors)}</p>
      </div>
    </div>
  );
}

export function AdminUpcomingResultBoard() {
  const current = useAdminStore((state) => state.currentPrediction);
  const nextFive = useAdminStore((state) => state.nextFive);
  const isLoading = useAdminStore((state) => state.isLoading);
  const protectionMode = useAdminStore((state) => state.protectionMode);
  const fetchUpcomingQueue = useAdminStore((state) => state.fetchUpcomingQueue);
  const livePeriod = useGameStore((state) => state.currentRound);
  const serverTimer = useGameStore((state) => state.timer);
  const secondsLeft = Math.max(0, serverTimer);

  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03]">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
        <div>
          <h2 className="text-sm font-bold text-white">Upcoming results</h2>
          <p className="text-[10px] text-slate-500">Realtime · hidden until publish</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          icon={<RefreshCw size={12} />}
          disabled={isLoading}
          onClick={() => void fetchUpcomingQueue()}
        >
          Refresh
        </Button>
      </div>

      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-slate-950/40 px-3 py-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-300/80">Current period</p>
          <p className="truncate text-sm font-bold tabular-nums text-white">{formatRoundLabel(livePeriod) || "—"}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5">
          <Clock size={14} className="text-amber-300" />
          <div className="text-right">
            <p className="text-base font-black leading-none tabular-nums text-white">{secondsLeft}s</p>
            <p className="text-[9px] text-slate-500">to publish</p>
          </div>
        </div>
      </div>

      {isLoading && !current ? (
        <div className="flex justify-center py-6">
          <Loader />
        </div>
      ) : current ? (
        <div className="space-y-2.5 p-3">
          {protectionMode ? (
            <p className="rounded-md border border-red-500/25 bg-red-500/10 px-2 py-1 text-[10px] font-semibold text-red-200">
              Protection mode active
            </p>
          ) : null}

          <div>
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-amber-200/80">
              Current · publishes next
            </p>
            <CompactOutcome outcome={current} variant="current" />
          </div>

          {(nextFive ?? []).length > 0 ? (
            <div>
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                Next in queue
              </p>
              <div className="flex gap-2 overflow-x-auto pb-0.5">
                {(nextFive ?? []).map((outcome, offset) => (
                  <CompactOutcome
                    key={`upcoming-${offset}-${outcome.number}`}
                    outcome={outcome}
                    variant="upcoming"
                    position={offset + 1}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="px-3 py-6 text-center text-xs text-slate-500">Queue not loaded — tap Refresh</p>
      )}
    </section>
  );
}
