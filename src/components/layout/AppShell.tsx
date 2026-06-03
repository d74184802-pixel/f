"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { BottomNav } from "@/src/components/layout/BottomNav";
import { Navbar } from "@/src/components/layout/Navbar";
import { useRequireAuth, useSessionSync, useTransferAccess } from "@/src/hooks/useAuth";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  useRequireAuth();
  useSessionSync();
  useTransferAccess();
  const pathname = usePathname();

  return (
    <div className="h-dvh bg-slate-100 text-slate-950 transition-colors dark:bg-slate-950 dark:text-white">
      <div className="mx-auto flex h-dvh max-w-[420px] flex-col bg-white shadow-2xl transition-colors dark:bg-slate-900">
        <Navbar />
        <motion.main
          key={pathname}
          className="flex w-full min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-3 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          onAnimationComplete={() => {
            window.dispatchEvent(new Event("bigwin:layout-settle"));
          }}
        >
          {children}
        </motion.main>
        <BottomNav />
      </div>
    </div>
  );
}
