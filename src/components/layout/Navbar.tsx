"use client";

import Link from "next/link";
import { Bell, Wallet } from "lucide-react";
import CountUp from "react-countup";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";

export function Navbar() {
  const balance = useAuthStore((state) => state.user?.balance ?? 0);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 px-3 pt-[env(safe-area-inset-top)] backdrop-blur-xl transition-colors dark:border-white/10 dark:bg-slate-900/90">
      <div className="flex min-h-14 items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={routes.home} className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-400 text-sm font-black text-slate-950 shadow-[0_0_28px_rgba(52,211,153,0.35)]">
              B
            </span>
            <span className="text-base font-bold tracking-wide">BigWin</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={routes.wallet}
            className="flex min-h-10 items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-3 text-sm font-semibold text-slate-950 dark:border-white/10 dark:bg-white/10 dark:text-white"
          >
            <Wallet size={16} className="text-emerald-300" />
            <CountUp key={balance} end={balance} duration={0.35} prefix="₹" separator="," />
          </Link>
          <button className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-300" aria-label="Notifications">
            <Bell size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
