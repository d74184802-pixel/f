"use client";

import { useEffect } from "react";
import { AdminRiskCommandCenter } from "@/src/components/admin/AdminRiskCommandCenter";
import { AdminUpcomingResultBoard } from "@/src/components/admin/AdminUpcomingResultBoard";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { useAdminRiskPolling } from "@/src/hooks/useAdminRisk";
import { useRoundSync } from "@/src/hooks/useRoundSync";
import { useSocket } from "@/src/hooks/useSocket";
import { useAdminStore } from "@/src/store/useAdminStore";

export default function AdminRiskPage() {
  useRoundSync();
  useSocket();
  useAdminRiskPolling(true);

  useEffect(() => {
    void useAdminStore.getState().fetchUpcomingQueue({ silent: true }).catch(() => undefined);
    void useAdminStore.getState().fetchAdminAnalytics({ silent: true }).catch(() => undefined);
  }, []);

  return (
    <AdminShell title="Risk Command">
      <div className="space-y-4">
        <AdminUpcomingResultBoard />
        <AdminRiskCommandCenter />
      </div>
    </AdminShell>
  );
}
