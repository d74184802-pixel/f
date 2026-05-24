"use client";

import { AdminAuthGuard } from "@/src/components/auth/AdminAuthGuard";
import { Loader } from "@/src/components/common/Loader";

export default function AdminAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthGuard>
      <div className="min-h-dvh bg-slate-950 text-white">{children}</div>
    </AdminAuthGuard>
  );
}
