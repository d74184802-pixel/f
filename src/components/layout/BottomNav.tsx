"use client";

import { useEffect } from "react";
import { Inbox } from "lucide-react";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useAgentStore } from "@/src/store/useAgentStore";
import { useWalletStore } from "@/src/store/useWalletStore";
import { useAgentPaymentAlerts } from "@/src/hooks/useAgentPaymentAlerts";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  HomeNavIcon3D,
  InviteNavIcon3D,
  MyNavIcon3D,
  RechargeNavIcon3D,
} from "@/src/components/home/fastwin/FastwinIcons3D";
import { routes } from "@/src/config/routes";

const NAV_ITEMS = [
  { href: routes.home, label: "Home", kind: "home" as const },
  { href: routes.profileReferral, label: "Invite", kind: "invite" as const },
  { href: routes.addMoney, label: "Recharge", kind: "recharge" as const },
  { href: routes.profile, label: "My", kind: "my" as const },
];

function NavIcon({ kind, active }: { kind: (typeof NAV_ITEMS)[number]["kind"]; active: boolean }) {
  if (kind === "home") return <HomeNavIcon3D active={active} />;
  if (kind === "invite") return <InviteNavIcon3D active={active} />;
  if (kind === "recharge") return <RechargeNavIcon3D active={active} />;
  return <MyNavIcon3D active={active} />;
}

export function BottomNav({ inFlow = false }: { inFlow?: boolean }) {
  const pathname = usePathname();
  const role = useAuthStore(state => state.role);
  const userId = useAuthStore(state => state.user?.id);
  const rechargeCount = useAgentStore(state => state.pendingRequests.length);
  const withdrawalCount = useWalletStore(state => state.agentRequests.filter(r => r.status === "PENDING").length);
  const fetchWithdrawals = useWalletStore(state => state.fetchAgentRequests);
  const queue = role === "agent" ? routes.transfer : role === "withdraw_agent" ? routes.withdraw : null;
  const count = role === "agent" ? rechargeCount : withdrawalCount;
  useAgentPaymentAlerts();
  useEffect(() => {
    if (!userId || role !== "withdraw_agent") return;
    function refresh() {
      if (!document.hidden && !useWalletStore.getState().isLoadingAgentRequests) {
        void fetchWithdrawals().catch(() => undefined);
      }
    }
    refresh();
    const timer = window.setInterval(refresh, 15000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [role, userId, fetchWithdrawals]);

  return (
    <nav className={clsx(inFlow ? "shrink-0" : "fixed bottom-0 left-1/2 -translate-x-1/2", "z-30 w-full max-w-[420px] border-t border-slate-200/80 bg-white px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.06)]")}>
      <div className={clsx("grid", queue ? "grid-cols-5" : "grid-cols-4")}>
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.kind === "my"
              ? pathname === item.href || pathname.startsWith("/profile")
              : item.kind === "invite"
                ? pathname === item.href || pathname.startsWith("/profile/referral")
                : pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              className={clsx(
                "flex min-h-[3.6rem] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition",
                isActive ? "text-[#2563eb]" : "text-[#60a5fa]",
              )}
            >
              <NavIcon kind={item.kind} active={isActive} />
              <span>{item.label}</span>
            </Link>
          );
        })}
        {queue && (
          <Link href={queue} aria-current={pathname === queue ? "page" : undefined}
            aria-label={`${count} pending ${role === "agent" ? "recharge" : "withdrawal"} requests`}
            className={clsx("flex min-h-[3.6rem] flex-col items-center justify-center gap-1 text-[11px] font-semibold", pathname === queue ? "text-blue-600" : "text-blue-400")}>
            <span className="relative"><Inbox size={23} />
              {count > 0 && <span className="absolute -right-3 -top-1 rounded-full bg-red-600 px-1 text-[10px] leading-4 text-white">{count > 99 ? "99+" : count}</span>}
            </span>
            Requests
          </Link>
        )}
      </div>
    </nav>
  );
}
