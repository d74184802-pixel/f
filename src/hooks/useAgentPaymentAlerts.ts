"use client";

import { useEffect } from "react";
import { getAgentPendingRequestsApi } from "@/src/api/agentDashboard.api";
import { requestAgentNotificationPermission } from "@/src/lib/notifications/agentPaymentAlert";
import { mergeAgentPendingRequests } from "@/src/lib/notifications/agentPaymentSync";
import { useAuthStore } from "@/src/store/useAuthStore";

const POLL_INTERVAL_MS = 15_000;

/**
 * Notification permission + poll fallback (detects new pending rows for inbox/alerts).
 */
export function useAgentPaymentAlerts(enabled = true): void {
  const role = useAuthStore((state) => state.role);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const isActive = enabled && isAuthenticated && role === "agent";

  useEffect(() => {
    if (!isActive) {
      return;
    }

    void requestAgentNotificationPermission();
  }, [isActive]);

  useEffect(() => {
    if (!isActive) {
      return;
    }

    const pollPending = async (): Promise<void> => {
      if (document.visibilityState !== "visible") {
        return;
      }

      try {
        const requests = await getAgentPendingRequestsApi();
        mergeAgentPendingRequests(requests);
      } catch {
        // Best-effort when socket misses an event.
      }
    };

    void pollPending();
    const intervalId = window.setInterval(() => void pollPending(), POLL_INTERVAL_MS);

    const onVisibilityChange = (): void => {
      if (document.visibilityState === "visible") {
        void pollPending();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [isActive]);
}
