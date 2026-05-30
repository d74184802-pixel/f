"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader } from "@/src/components/common/Loader";
import { routes } from "@/src/config/routes";
import { getAuthToken } from "@/src/lib/auth/session";
import { useAuthStore } from "@/src/store/useAuthStore";

interface GuestGuardProps {
  children: React.ReactNode;
}

export function GuestGuard({ children }: GuestGuardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);
  const role = useAuthStore((state) => state.role);
  const requiresAdmin2FA = useAuthStore((state) => state.requiresAdmin2FA);
  const isAdminVerified = useAuthStore((state) => state.isAdminVerified);

  const storageToken = getAuthToken();
  const hasNoToken = !storageToken;
  const isLoggedIn = Boolean(!hasNoToken && isAuthenticated && token && storageToken);
  const adminNeedsPasscode = role === "admin" && requiresAdmin2FA && !isAdminVerified;

  useEffect(() => {
    if (hasNoToken || !hasHydrated || !isLoggedIn || adminNeedsPasscode) {
      return;
    }

    const next = searchParams.get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) {
      router.replace(next);
      return;
    }

    if (role === "admin" && isAdminVerified) {
      router.replace(routes.admin);
      return;
    }

    router.replace(routes.home);
  }, [adminNeedsPasscode, hasHydrated, hasNoToken, isAdminVerified, isLoggedIn, role, router, searchParams]);

  if (hasNoToken) {
    return children;
  }

  if (!hasHydrated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-900">
        <Loader label="Loading…" />
      </div>
    );
  }

  if (isLoggedIn && !adminNeedsPasscode) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-900">
        <Loader label="Redirecting…" />
      </div>
    );
  }

  return children;
}
