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
    <section className="glass-card rounded-xl p-2.5">
      <div className="mb-2">
        <p className="text-xs font-bold text-slate-950 dark:text-white">
          Fastwin Official on Telegram
        </p>
        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
          Join our community for support, tips, and the latest news.
        </p>
      </div>

      {/* Always show both cards side by side */}
      <div className="grid grid-cols-2 gap-1.5">
        {LINKS.map((link) => {
          const Icon = link.icon;

          return (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2 rounded-lg border border-sky-400/25 bg-sky-500/10 p-2 transition hover:border-sky-400/45 hover:bg-sky-500/15"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-sky-500/20 text-sky-600 dark:text-sky-300">
                <Icon size={14} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 text-xs font-semibold text-slate-950 dark:text-white">
                  {link.label}
                  <ExternalLink
                    size={10}
                    className="opacity-0 transition group-hover:opacity-100"
                    aria-hidden
                  />
                </span>

                <span className="mt-0.5 block text-[10px] leading-snug text-slate-500 dark:text-slate-400">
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
