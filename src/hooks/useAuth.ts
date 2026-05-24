"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { routes } from "@/src/config/routes";
import { canAccessAdminRoutes } from "@/src/lib/auth/roles";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useWalletStore } from "@/src/store/useWalletStore";

export function useSessionSync(): void {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const refreshUser = useAuthStore((state) => state.refreshUser);
  const hydrateWallet = useWalletStore((state) => state.hydrateWallet);

  const sync = useCallback(async () => {
    await refreshUser();
    await hydrateWallet();
  }, [refreshUser, hydrateWallet]);

  useEffect(() => {
    if (!hasHydrated || !isAuthenticated) {
      return;
    }

    void sync();
  }, [hasHydrated, isAuthenticated, sync]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const onVisible = (): void => {
      void sync();
    };

    const handleVisibility = (): void => {
      if (document.visibilityState === "visible") {
        onVisible();
      }
    };

    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isAuthenticated, sync]);
}

export function useRequireAuth(): void {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated || !token) {
      router.replace(routes.login);
    }
  }, [hasHydrated, isAuthenticated, router, token]);
}

export { useTransferAccess } from "@/src/hooks/useTransferAccess";
export { useRequireRole } from "@/src/hooks/useRequireRole";

export function useRequireAdmin(): void {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const isAdminVerified = useAuthStore((state) => state.isAdminVerified);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated || !token) {
      router.replace(routes.login);
      return;
    }

    if (!canAccessAdminRoutes(role, isAdminVerified)) {
      router.replace(routes.home);
    }
  }, [hasHydrated, isAdminVerified, isAuthenticated, role, router, token]);
}

export function useRequireWithdrawAgent(): void {
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated || !token) {
      router.replace(routes.login);
      return;
    }

    if (role !== "withdraw_agent") {
      router.replace(routes.home);
    }
  }, [hasHydrated, isAuthenticated, role, router, token]);
}
