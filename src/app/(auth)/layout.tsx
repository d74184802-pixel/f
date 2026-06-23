"use client";

import { Suspense } from "react";
import { GuestGuard } from "@/src/components/auth/GuestGuard";
import { Loader } from "@/src/components/common/Loader";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-900">
          <Loader label="Loading…" />
        </div>
      }
    >
      <GuestGuard>{children}</GuestGuard>
    </Suspense>
  );
}
