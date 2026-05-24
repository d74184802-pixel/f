"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Shield, LogOut } from "lucide-react";
import { AdminNav } from "@/src/components/admin/AdminNav";
import { Button } from "@/src/components/common/Button";
import { useRequireAdmin, useSessionSync } from "@/src/hooks/useAuth";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";

interface AdminShellProps {
  title?: string;
  children: React.ReactNode;
}

export function AdminShell({ title = "Admin", children }: AdminShellProps) {
  useRequireAdmin();
  useSessionSync();
  const logout = useAuthStore((s) => s.logout);

  return (
    <div className="h-dvh bg-slate-950 text-white">
      <div className="mx-auto flex h-dvh max-w-[420px] flex-col bg-slate-950">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/90 px-3 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
          <div className="flex min-h-14 items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-400 text-slate-950 shadow-[0_0_28px_rgba(52,211,153,0.25)]">
                <Shield size={18} />
              </span>
              <div>
                <p className="text-sm font-black leading-4">{title}</p>
                <Link href={routes.home} className="text-xs text-slate-400">
                  Back to app
                </Link>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-xl"
              icon={<LogOut size={16} />}
              onClick={() => void logout()}
            >
              Logout
            </Button>
          </div>
        </header>

        <motion.main
          className="flex-1 overflow-y-auto px-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          <AdminNav />
          {children}
        </motion.main>
      </div>
    </div>
  );
}

