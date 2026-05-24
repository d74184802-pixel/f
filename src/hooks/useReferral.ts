"use client";

import { useCallback, useEffect, useState } from "react";
import { getReferralApi } from "@/src/api/auth.api";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useWalletStore } from "@/src/store/useWalletStore";
import type { ReferralStatus } from "@/src/types/referral.types";

export function useReferral() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const authBalance = useAuthStore((state) => state.user?.balance);
  const walletBalance = useWalletStore((state) => state.balance);

  const [status, setStatus] = useState<ReferralStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    if (!isAuthenticated) {
      setStatus(null);
      setIsLoading(false);
      return;
    }

    if (!options?.silent) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const data = await getReferralApi();
      setStatus(data);
    } catch (err) {
      setError(getSafeApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }
    void refresh();
  }, [hasHydrated, refresh, authBalance, walletBalance]);

  return { status, isLoading, error, refresh };
}
