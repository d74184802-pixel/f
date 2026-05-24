"use client";

import { useEffect } from "react";
import { AdminAnalyticsSection } from "@/src/components/admin/AdminAnalyticsSection";
import { AdminBetHistorySection } from "@/src/components/admin/AdminBetHistorySection";
import { AdminLiveRoundPanel } from "@/src/components/admin/AdminLiveRoundPanel";
import { AdminPredictionPanel } from "@/src/components/admin/AdminPredictionPanel";
import { AdminPublishedHistoryPanel } from "@/src/components/admin/AdminPublishedHistoryPanel";
import { AdminQuickLinks } from "@/src/components/admin/AdminQuickLinks";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { useRoundSync } from "@/src/hooks/useRoundSync";
import { useSocket } from "@/src/hooks/useSocket";
import { useAdminStore } from "@/src/store/useAdminStore";

export default function AdminDashboardPage() {
  useRoundSync();
  const { isConnected } = useSocket();

  useEffect(() => {
    void useAdminStore.getState().fetchUpcomingQueue().catch(() => undefined);
  }, []);

  return (
    <AdminShell title="Control Center">
      <div className="space-y-4">
        <AdminQuickLinks />

        <AdminLiveRoundPanel isConnected={isConnected} />
        <AdminAnalyticsSection />
        <AdminPredictionPanel />
        <AdminPublishedHistoryPanel />
        <AdminBetHistorySection />
      </div>
    </AdminShell>
  );
}
