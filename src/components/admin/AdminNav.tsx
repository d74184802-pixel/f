"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { ArrowLeftRight, LayoutDashboard, ListOrdered, Plane, ShieldAlert, UserCog, Users } from "lucide-react";
import { routes } from "@/src/config/routes";

const links = [
  { href: routes.admin, label: "Home", icon: LayoutDashboard, exact: true },
  { href: routes.adminRisk, label: "Risk", icon: ShieldAlert, exact: false },
  { href: routes.adminResults, label: "Queue", icon: ListOrdered, exact: false },
  { href: routes.adminUsers, label: "Users", icon: Users, exact: false },
  { href: routes.adminAgents, label: "Agents", icon: UserCog, exact: false },
  { href: routes.adminTransferSettings, label: "Xfer", icon: ArrowLeftRight, exact: false },
  { href: routes.aviator, label: "Aviator", icon: Plane, exact: false },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="mb-3 flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.04] p-1">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = link.exact ? pathname === link.href : pathname.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={clsx(
              "flex min-w-[4.5rem] flex-1 items-center justify-center gap-1 rounded-lg px-1.5 py-2.5 text-[10px] font-semibold transition sm:text-xs",
              isActive
                ? "bg-emerald-400/20 text-emerald-100"
                : "text-slate-400 hover:bg-white/5 hover:text-slate-200",
            )}
          >
            <Icon size={16} />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
