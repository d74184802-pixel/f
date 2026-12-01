"use client";

import { AdminAuthGuard } from "@/src/components/auth/AdminAuthGuard";
import { usePathname } from "next/navigation";

export default function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <AdminAuthGuard>
      <div key={pathname} className="page-entrance min-h-dvh bg-slate-950 text-white">{children}</div>
    </AdminAuthGuard>
  );
}
