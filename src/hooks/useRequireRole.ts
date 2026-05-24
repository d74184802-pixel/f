"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { routes } from "@/src/config/routes";
import { canAccessAdminRoutes } from "@/src/lib/auth/roles";
import { useAuthStore } from "@/src/store/useAuthStore";
import type { UserRole } from "@/src/types/auth.types";

interface UseRequireRoleOptions {
  allowedRoles: UserRole[];
  requireAdminVerified?: boolean;
  redirectTo?: string;
}

export function useRequireRole({
  allowedRoles,
  requireAdminVerified = false,
  redirectTo = routes.home,
}: UseRequireRoleOptions): void {
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const isAdminVerified = useAuthStore((state) => state.isAdminVerified);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated) {
      router.replace(routes.login);
      return;
    }

    if (!role || !allowedRoles.includes(role)) {
      router.replace(redirectTo);
      return;
    }

    if (requireAdminVerified && !canAccessAdminRoutes(role, isAdminVerified)) {
      router.replace(routes.login);
    }
  }, [allowedRoles, hasHydrated, isAdminVerified, isAuthenticated, redirectTo, requireAdminVerified, role, router]);
}
