"use client";

import clsx from "clsx";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { BottomNav } from "@/src/components/layout/BottomNav";
import { Navbar } from "@/src/components/layout/Navbar";
import { PolicyFooter } from "./PolicyFooter";
import { routes } from "@/src/config/routes";

const IMMERSIVE_PATHS = new Set<string>([routes.aviator]);
const FIT_VIEWPORT_PATHS = new Set<string>([routes.dice]);
const HIDE_NAVBAR_PATHS = new Set<string>([
  "/rewards",
  "/check-in",
  routes.home,
  routes.profile,
  routes.profileReferral,
  routes.aviator,
  routes.addMoney,
  routes.withdraw,
]);

interface AppShellProps {
  children: React.ReactNode;
  reserveTabSpace?: boolean;
}

export function AppShell({ children, reserveTabSpace = false }: AppShellProps) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const immersive = IMMERSIVE_PATHS.has(pathname);
  const fitViewport = FIT_VIEWPORT_PATHS.has(pathname);
  const hideNavbar = HIDE_NAVBAR_PATHS.has(pathname);
  const isReferralPage = pathname === routes.profileReferral;
  const isHomePage = pathname === routes.home;
  const isRechargePage = pathname === routes.addMoney;
  const isWithdrawPage = pathname === routes.withdraw;

  const scrollAboveTabs = reserveTabSpace || isRechargePage || isWithdrawPage || pathname === routes.transfer;

  return (
    <div className="h-dvh bg-slate-100 text-slate-950 transition-colors dark:bg-slate-950 dark:text-white">
      <div className="mx-auto flex h-dvh max-w-[420px] flex-col bg-white shadow-2xl transition-colors dark:bg-slate-900">
        {hideNavbar ? null : <Navbar />}
        <motion.main
          key={pathname}
          className={clsx(
            "flex w-full min-w-0 flex-1 flex-col overflow-x-hidden",
            scrollAboveTabs
              ? clsx("min-h-0 overflow-y-auto overscroll-y-contain pb-3", !hideNavbar && "px-3 pt-3")
              : immersive
              ? "min-h-0 overflow-y-auto overscroll-y-contain px-0 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)]"
              : fitViewport
                ? "min-h-0 overflow-hidden px-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-[clamp(0.5rem,1.5dvh,0.75rem)]"
                : isReferralPage
                  ? "min-h-0 overflow-y-auto px-0 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-0"
                  : hideNavbar
                    ? clsx("min-h-0 overflow-y-auto px-3 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-[calc(0.75rem+env(safe-area-inset-top))]", isHomePage && "bg-[#f8fafc]")
                    : "min-h-0 overflow-y-auto px-3 pb-[calc(6.25rem+env(safe-area-inset-bottom))] pt-3",
          )}
          initial={reduceMotion ? false : { opacity: 0.85, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => {
            window.dispatchEvent(new Event("Fastwin:layout-settle"));
          }}
        >
          {children}
          {(isHomePage || pathname === routes.profile || pathname === routes.settings) && <PolicyFooter />}
        </motion.main>
        <BottomNav inFlow={scrollAboveTabs} />
      </div>
    </div>
  );
}
