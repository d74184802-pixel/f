"use client";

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

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className={clsx("fixed bottom-0 left-1/2 z-30 w-full max-w-[420px] -translate-x-1/2 border-t border-slate-200/80 bg-white px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.06)]", pathname === routes.home && "md:bottom-6 md:rounded-full md:border md:p-3 md:shadow-lg")}>
      <div className="grid grid-cols-4">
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
      </div>
    </nav>
  );
}
