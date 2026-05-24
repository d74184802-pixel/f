"use client";

import Link from "next/link";
import { ArrowLeftRight, ChevronRight, Users } from "lucide-react";
import { routes } from "@/src/config/routes";

const links = [
  { href: routes.adminUsers, title: "Users", description: "All roles & balances", icon: Users, tone: "violet" as const },
  { href: routes.adminTransferSettings, title: "Transfers", description: "Agent permissions", icon: ArrowLeftRight, tone: "emerald" as const },
];

const toneStyles = {
  violet: { card: "border-violet-400/20 bg-violet-400/10 hover:bg-violet-400/15", icon: "bg-violet-400/20 text-violet-200", title: "text-violet-50", desc: "text-violet-100/70", chevron: "text-violet-300/80" },
  emerald: { card: "border-emerald-400/20 bg-emerald-400/10 hover:bg-emerald-400/15", icon: "bg-emerald-400/20 text-emerald-200", title: "text-emerald-50", desc: "text-emerald-100/70", chevron: "text-emerald-300/80" },
};

export function AdminQuickLinks() {
  return (
    <div className="grid grid-cols-2 gap-2">
      {links.map((link) => {
        const Icon = link.icon;
        const tone = toneStyles[link.tone];
        return (
          <Link key={link.href} href={link.href} className={`flex items-center gap-2 rounded-2xl border p-3 transition ${tone.card}`}>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone.icon}`}><Icon size={18} /></span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-black ${tone.title}`}>{link.title}</p>
              <p className={`truncate text-[10px] ${tone.desc}`}>{link.description}</p>
            </div>
            <ChevronRight className={`shrink-0 ${tone.chevron}`} size={16} />
          </Link>
        );
      })}
    </div>
  );
}
