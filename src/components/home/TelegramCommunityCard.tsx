"use client";

import { ExternalLink, Megaphone, Users } from "lucide-react";
import { TELEGRAM_LINKS } from "@/src/config/social";

const LINKS = [
  {
    href: TELEGRAM_LINKS.group,
    label: "Join Group",
    description: "Get the latest news and updates",
    icon: Users,
  },
  {
    href: TELEGRAM_LINKS.channel,
    label: "Join Channel",
    description: "Official updates and announcements",
    icon: Megaphone,
  },
] as const;

export function TelegramCommunityCard() {
  return (
    <section className="glass-card rounded-xl p-3">
      <div className="mb-3">
        <p className="text-sm font-bold text-slate-950 dark:text-white">BigWin Official on Telegram</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Join our community for support, tips, and the latest news.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-sky-400/25 bg-sky-500/10 p-3 transition hover:border-sky-400/45 hover:bg-sky-500/15"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sky-500/20 text-sky-600 dark:text-sky-300">
                <Icon size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 text-sm font-bold text-slate-950 dark:text-white">
                  {link.label}
                  <ExternalLink
                    size={12}
                    className="opacity-0 transition group-hover:opacity-100"
                    aria-hidden
                  />
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {link.description}
                </span>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
