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

    let stopped = false;
    let timer: number | undefined;
    const poll = async (silent: boolean) => {
      try {
        await fetchRiskDashboard({ silent });
      } catch {
        // The store exposes the failure to the dashboard; retry on the next poll.
      } finally {
        if (!stopped) timer = window.setTimeout(() => void poll(true), RISK_POLL_MS);
      }
    };
    void poll(false);

    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [enabled, fetchRiskDashboard]);
}
