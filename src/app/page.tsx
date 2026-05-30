"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader } from "@/src/components/common/Loader";
import { routes } from "@/src/config/routes";
import { getAuthToken } from "@/src/lib/auth/session";

export default function IndexPage() {
  const router = useRouter();

  useEffect(() => {
    const storageToken = getAuthToken();
    if (storageToken) {
      router.replace(routes.home);
    } else {
      router.replace(routes.login);
    }
  }, [router]);

  return (
    <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-950">
      <Loader label="Loading…" />
    </div>
  );
}
