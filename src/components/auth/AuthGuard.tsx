"use client";

import { useEffect, useMemo, useState } from "react";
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

  const [storageToken, setStorageToken] = useState<string | null | undefined>(undefined);

  const loginUrl = useMemo(() => {
    const query = searchParams.toString();
    const next = `${pathname}${query ? `?${query}` : ""}`;
    return `${routes.login}?next=${encodeURIComponent(next)}`;
  }, [pathname, searchParams]);

  useEffect(() => {
    setStorageToken(getAuthToken());
  }, []);

  useEffect(() => {
    if (storageToken === undefined) return;

    if (!storageToken) {
      router.replace(loginUrl);
      return;
    }

    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated || !token) {
      router.replace(loginUrl);
    }
  }, [hasHydrated, isAuthenticated, loginUrl, router, storageToken, token]);

  if (storageToken === undefined) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-950">
        <Loader label="Checking session…" />
      </div>
    );
  }

  if (!storageToken) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-950">
        <Loader label="Redirecting to login…" />
      </div>
    );
  }

  if (!hasHydrated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-950">
        <Loader label="Checking session…" />
      </div>
    );
  }

  if (!isAuthenticated || !token) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-950">
        <Loader label="Redirecting to login…" />
      </div>
    );
  }

  return children;
}
