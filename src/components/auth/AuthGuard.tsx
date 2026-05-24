"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader } from "@/src/components/common/Loader";
import { routes } from "@/src/config/routes";
import { getAuthToken } from "@/src/lib/auth/session";
import { useAuthStore } from "@/src/store/useAuthStore";

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);

  const storageToken = typeof window !== "undefined" ? getAuthToken() : null;
  const isAllowed = Boolean(isAuthenticated && token && storageToken);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAllowed) {
      const next = encodeURIComponent(`${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`);
      router.replace(`${routes.login}?next=${next}`);
    }
  }, [hasHydrated, isAllowed, pathname, router, searchParams]);

  if (!hasHydrated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-950">
        <Loader label="Checking session…" />
      </div>
    );
  }

  if (!isAllowed) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-950">
        <Loader label="Redirecting to login…" />
      </div>
    );
  }

  return children;
}
