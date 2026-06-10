"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useReferralStore } from "@/src/store/useReferralStore";
import { useWalletStore } from "@/src/store/useWalletStore";

export function useReferral() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const authBalance = useAuthStore((state) => state.user?.balance);
  const walletBalance = useWalletStore((state) => state.balance);
  const balanceKey = `${authBalance ?? 0}:${walletBalance ?? 0}`;
  const lastBalanceKey = useRef<string | null>(null);

  const status = useReferralStore((state) => state.status);
  const isLoading = useReferralStore((state) => state.isLoading);
  const error = useReferralStore((state) => state.error);
  const hasLoaded = useReferralStore((state) => state.hasLoaded);
  const fetchReferral = useReferralStore((state) => state.fetchReferral);
  const reset = useReferralStore((state) => state.reset);

  const refresh = useCallback(
    (options?: { silent?: boolean }) => fetchReferral(options),
    [fetchReferral],
  );

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated) {
      lastBalanceKey.current = null;
      reset();
      return;
    }

    if (!hasLoaded) {
      void fetchReferral();
    }
  }, [fetchReferral, hasHydrated, hasLoaded, isAuthenticated, reset]);

  useEffect(() => {
    if (!hasHydrated || !isAuthenticated || !hasLoaded) {
      return;
    }

    if (lastBalanceKey.current === null) {
      lastBalanceKey.current = balanceKey;
      return;
    }

    if (lastBalanceKey.current === balanceKey) {
      return;
    }

    lastBalanceKey.current = balanceKey;
    void fetchReferral({ silent: true });
  }, [balanceKey, fetchReferral, hasHydrated, hasLoaded, isAuthenticated]);

  return { status, isLoading, error, refresh };
}
