"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { ArrowDownToLine, Gamepad2, History, Home, User, Wallet, IndianRupee } from "lucide-react";
import { isWithdrawAgentRole } from "@/src/lib/auth/roles";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useTransferStore } from "@/src/store/useTransferStore";

const baseItems = [
  { href: routes.home, label: "Home", icon: Home },
  { href: routes.game, label: "Game", icon: Gamepad2 },
  { href: routes.wallet, label: "Wallet", icon: Wallet },
  { href: routes.history, label: "History", icon: History },
  { href: routes.profile, label: "Profile", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  const role = useAuthStore((state) => state.role);
  const canTransfer = useTransferStore((state) => state.canTransfer);
  const showTransferNav = canTransfer || role === "agent";
  const showWithdrawAgentNav = isWithdrawAgentRole(role);

  const items = showWithdrawAgentNav
    ? [
        baseItems[0],
        baseItems[2],
        { href: routes.withdraw, label: "Payouts", icon: ArrowDownToLine },
        baseItems[3],
        baseItems[4],
      ]
    : showTransferNav
      ? [
          baseItems[0],
          baseItems[1],
          baseItems[2],
          { href: routes.transfer, label: "Recharge", icon: IndianRupee },
          baseItems[3],
          baseItems[4],
        ]
      : baseItems;

  const colCount = items.length;

  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[420px] -translate-x-1/2 border-t border-slate-200/80 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/95">
      <div className={colCount === 6 ? "grid grid-cols-6" : colCount === 5 ? "grid grid-cols-5" : "grid grid-cols-4"}>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition",
                isActive ? "text-emerald-500 dark:text-emerald-300" : "text-slate-500 dark:text-slate-400",
              )}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
