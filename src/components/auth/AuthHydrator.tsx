"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/src/store/useAuthStore";

const HYDRATION_TIMEOUT_MS = 800;

/**
 * Ensures auth persist finishes (or times out) so route guards never spin forever.
 */
export function AuthHydrator() {
  useEffect(() => {
    let cancelled = false;

    const finishHydration = (): void => {
      if (!cancelled && !useAuthStore.getState().hasHydrated) {
        useAuthStore.getState().setHasHydrated(true);
      }
    };

    const unsubFinish = useAuthStore.persist.onFinishHydration(() => {
      finishHydration();
    });

    void Promise.resolve(useAuthStore.persist.rehydrate()).finally(() => {
      finishHydration();
    });

    const timeout = window.setTimeout(finishHydration, HYDRATION_TIMEOUT_MS);

    return () => {
      cancelled = true;
      unsubFinish();
      window.clearTimeout(timeout);
    };
  }, []);

  return null;
}
