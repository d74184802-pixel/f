"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { ArrowLeftRight, LayoutDashboard, Users } from "lucide-react";
import { routes } from "@/src/config/routes";

const links = [
  { href: routes.admin, label: "Dashboard", icon: LayoutDashboard },
  { href: routes.adminUsers, label: "Users", icon: Users },
  { href: routes.adminTransferSettings, label: "Transfers", icon: ArrowLeftRight },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="mb-3 flex gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-1">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive =
          link.href === routes.admin ? pathname === routes.admin : pathname.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={clsx(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-semibold transition",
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
