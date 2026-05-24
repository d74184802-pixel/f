"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useTransferStore } from "@/src/store/useTransferStore";

export function useTransferAccess(): void {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const fetchAccess = useTransferStore((state) => state.fetchAccess);
  const reset = useTransferStore((state) => state.reset);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated) {
      reset();
      return;
    }

    void fetchAccess();
  }, [fetchAccess, hasHydrated, isAuthenticated, reset]);
}
