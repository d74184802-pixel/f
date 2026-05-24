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

  const storageToken = typeof window !== "undefined" ? getAuthToken() : null;
  const isLoggedIn = Boolean(isAuthenticated && token && storageToken);

  useEffect(() => {
    if (!hasHydrated || !isLoggedIn) {
      return;
    }

    if (role === "admin" && requiresAdmin2FA && !isAdminVerified) {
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
  }, [hasHydrated, isAdminVerified, isLoggedIn, requiresAdmin2FA, role, router, searchParams]);

  if (!hasHydrated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-900">
        <Loader label="Loading…" />
      </div>
    );
  }

  if (isLoggedIn && !(role === "admin" && requiresAdmin2FA && !isAdminVerified)) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-900">
        <Loader label="Redirecting…" />
      </div>
    );
  }

  return children;
}
