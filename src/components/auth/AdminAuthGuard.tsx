"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader } from "@/src/components/common/Loader";
import { routes } from "@/src/config/routes";
import { canAccessAdminRoutes } from "@/src/lib/auth/roles";
import { getAuthToken } from "@/src/lib/auth/session";
import { useAuthStore } from "@/src/store/useAuthStore";

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);
  const role = useAuthStore((state) => state.role);
  const isAdminVerified = useAuthStore((state) => state.isAdminVerified);

  const storageToken = typeof window !== "undefined" ? getAuthToken() : null;
  const canAccess = Boolean(
    isAuthenticated && token && storageToken && canAccessAdminRoutes(role, isAdminVerified),
  );

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated || !token || !storageToken) {
      router.replace(routes.login);
      return;
    }

    if (!canAccessAdminRoutes(role, isAdminVerified)) {
      router.replace(routes.home);
    }
  }, [hasHydrated, isAdminVerified, isAuthenticated, role, router, storageToken, token]);

  if (!hasHydrated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-950">
        <Loader label="Checking admin session…" />
      </div>
    );
  }

  if (!canAccess) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-950">
        <Loader label="Redirecting…" />
      </div>
    );
  }

  return children;
}
