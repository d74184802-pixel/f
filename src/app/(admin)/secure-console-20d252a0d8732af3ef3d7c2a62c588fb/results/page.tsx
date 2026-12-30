"use client";

import { useEffect, useState } from "react";
import { AdminPredictionPanel } from "@/src/components/admin/AdminPredictionPanel";
import { AdminUpcomingResultBoard } from "@/src/components/admin/AdminUpcomingResultBoard";
import { AdminQueueRiskSummary } from "@/src/components/admin/AdminQueueRiskSummary";
import { AdminTimedResultManager } from "@/src/components/admin/AdminTimedResultManager";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { useAdminRiskPolling } from "@/src/hooks/useAdminRisk";
import { useRoundSync } from "@/src/hooks/useRoundSync";
import { useSocket } from "@/src/hooks/useSocket";
import { useAdminStore } from "@/src/store/useAdminStore";

type GameTab = "FAST_PARITY" | "PARITY" | "SAPRE";

const TABS: { id: GameTab; label: string }[] = [
  { id: "FAST_PARITY", label: "Fast Parity" },
  { id: "PARITY", label: "Parity" },
  { id: "SAPRE", label: "Sapre" },
];

export default function AdminResultsPage() {
  const [tab, setTab] = useState<GameTab>("FAST_PARITY");
  useRoundSync();
  useSocket();
  useAdminRiskPolling(tab === "FAST_PARITY");

  useEffect(() => {
    void useAdminStore.getState().fetchUpcomingQueue().catch(() => undefined);
  }, []);

  return (
    <AdminShell title="Result Queue">
      <div className="space-y-4">
        <div className="flex gap-2 rounded-xl border border-slate-200 bg-white p-2">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
              className="flex-1 rounded-lg p-2 text-xs font-semibold text-slate-700 aria-pressed:bg-sky-100 aria-pressed:text-sky-800 sm:text-sm"
            >
              {item.label}
            </button>
          ))}
        </div>
        {tab === "FAST_PARITY" ? (
          <>
            <AdminUpcomingResultBoard />
            <AdminQueueRiskSummary />
            <AdminPredictionPanel />
          </>
        ) : (
          <AdminTimedResultManager key={tab} game={tab} />
        )}
      </div>
    </AdminShell>
  );
}
