"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Bell, ScrollText, Wallet } from "lucide-react";
import CountUp from "react-countup";
import { GameRulesSheet } from "@/src/components/common/GameRulesSheet";
import { NotificationSheet } from "@/src/components/layout/NotificationSheet";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useNotificationStore } from "@/src/store/useNotificationStore";

export function Navbar() {
  const balance = useAuthStore((state) => state.user?.balance ?? 0);
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  return (
    <>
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
              <Wallet size={16} className="text-emerald-600 dark:text-emerald-300" />
              <CountUp key={balance} end={balance} duration={0.35} prefix="₹" separator="," />
            </Link>
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              className="flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 text-xs font-bold text-slate-600 transition dark:border-white/10 dark:bg-white/10 dark:text-slate-300"
              aria-label="Game rules"
            >
              <ScrollText size={16} className="shrink-0" />
              <span className="hidden sm:inline">Rules</span>
            </button>
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              className={clsx(
                "relative grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-slate-100 text-slate-600 transition dark:border-white/10 dark:bg-white/10 dark:text-slate-300",
                unreadCount > 0 && "border-emerald-400/40 text-emerald-700 dark:text-emerald-200",
              )}
              aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : "Notifications"}
            >
              <Bell size={18} />
              {unreadCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 grid min-h-[18px] min-w-[18px] place-items-center rounded-full bg-emerald-500 px-1 text-[10px] font-black text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      <GameRulesSheet isOpen={rulesOpen} onClose={() => setRulesOpen(false)} />
      <NotificationSheet isOpen={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
    </>
  );
}
