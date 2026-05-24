"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader } from "@/src/components/common/Loader";
import { routes } from "@/src/config/routes";
import { getAuthToken } from "@/src/lib/auth/session";
import { useAuthStore } from "@/src/store/useAuthStore";

export default function IndexPage() {
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    const storageToken = getAuthToken();
    if (isAuthenticated && token && storageToken) {
      router.replace(routes.home);
      return;
    }

    router.replace(routes.login);
  }, [hasHydrated, isAuthenticated, router, token]);

  return (
    <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-950">
      <Loader label="Loading…" />
    </div>
  );
}
