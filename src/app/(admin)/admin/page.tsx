"use client";

import { useEffect } from "react";
import { AdminTimedResults } from "@/src/components/admin/AdminTimedResults";
import { AdminAnalyticsSection } from "@/src/components/admin/AdminAnalyticsSection";
import { AdminAviatorCrashPanel } from "@/src/components/admin/AdminAviatorCrashPanel";
import { AdminGameWalletsPanel } from "@/src/components/admin/AdminGameWalletsPanel";
import { AdminBetHistorySection } from "@/src/components/admin/AdminBetHistorySection";
import { AdminLiveRoundPanel } from "@/src/components/admin/AdminLiveRoundPanel";
import { AdminPublishedHistoryPanel } from "@/src/components/admin/AdminPublishedHistoryPanel";
import { AdminUpcomingResultBoard } from "@/src/components/admin/AdminUpcomingResultBoard";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { useRoundSync } from "@/src/hooks/useRoundSync";
import { useSocket } from "@/src/hooks/useSocket";
import { useAdminStore } from "@/src/store/useAdminStore";

export default function AdminDashboardPage() {
  useRoundSync();
  const { isConnected } = useSocket();

  useEffect(() => {
    void useAdminStore.getState().fetchAdminAnalytics().catch(() => undefined);
    void useAdminStore.getState().fetchUpcomingQueue({ silent: true }).catch(() => undefined);
  }, []);

  return (
    <AdminShell title="Control Center">
      <div className="space-y-3">
        <AdminLiveRoundPanel isConnected={isConnected} />
        <AdminAviatorCrashPanel />
        <AdminGameWalletsPanel />
        <AdminUpcomingResultBoard />
        <AdminTimedResults />
        <AdminAnalyticsSection />
        <AdminPublishedHistoryPanel limit={8} />
        <AdminBetHistorySection />
      </div>
    </AdminShell>
  );
}
