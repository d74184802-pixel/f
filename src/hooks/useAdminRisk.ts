"use client";

import { useEffect } from "react";
import { useAdminStore } from "@/src/store/useAdminStore";

const RISK_POLL_MS = 4000;

/** Poll house risk + wallet during admin sessions (active round). */
export function useAdminRiskPolling(enabled = true): void {
  const fetchRiskDashboard = useAdminStore((state) => state.fetchRiskDashboard);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    void fetchRiskDashboard();

    const interval = window.setInterval(() => {
      void fetchRiskDashboard({ silent: true });
    }, RISK_POLL_MS);

    return () => {
      window.clearInterval(interval);
    };
  }, [enabled, fetchRiskDashboard]);
}
