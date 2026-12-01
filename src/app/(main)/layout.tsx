"use client";

import { Suspense } from "react";
import { AuthGuard } from "@/src/components/auth/AuthGuard";
import { Loader } from "@/src/components/common/Loader";
import { useSessionSync, useTransferAccess } from "@/src/hooks/useAuth";

function SessionServices({ children }: { children: React.ReactNode }) {
  useSessionSync();
  useTransferAccess();
  return children;
}

export default function MainAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-950">
          <Loader label="Loading…" />
        </div>
      }
    >
      <AuthGuard><SessionServices>{children}</SessionServices></AuthGuard>
    </Suspense>
  );
}
