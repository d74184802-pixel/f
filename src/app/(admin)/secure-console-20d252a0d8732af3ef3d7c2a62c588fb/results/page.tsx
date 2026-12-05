"use client";

import { useEffect } from "react";
import { AdminPredictionPanel } from "@/src/components/admin/AdminPredictionPanel";
import { AdminUpcomingResultBoard } from "@/src/components/admin/AdminUpcomingResultBoard";
import { AdminQueueRiskSummary } from "@/src/components/admin/AdminQueueRiskSummary";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { useAdminRiskPolling } from "@/src/hooks/useAdminRisk";
import { useRoundSync } from "@/src/hooks/useRoundSync";
import { useSocket } from "@/src/hooks/useSocket";
import { useAdminStore } from "@/src/store/useAdminStore";

export default function AdminResultsPage() {
  useRoundSync();
  useSocket();
  useAdminRiskPolling(true);

  useEffect(() => {
    void useAdminStore.getState().fetchUpcomingQueue().catch(() => undefined);
  }, []);

  return (
    <AdminShell title="Result Queue">
      <div className="space-y-4">
        <AdminUpcomingResultBoard />
        <AdminQueueRiskSummary />
        <AdminPredictionPanel />
      </div>
    </AdminShell>
  );
}
