"use client";

import { useRef } from "react";
import { ArrowUpRight, ExternalLink, Megaphone, Headphones, Users, X } from "lucide-react";
import { TELEGRAM_LINKS } from "@/src/config/social";

const LINKS = [
  {
    href: TELEGRAM_LINKS.support,
    label: "24/7 Customer Support",
    description: "Message the support bot",
    icon: Headphones,
  },
  {
    href: TELEGRAM_LINKS.channel,
    label: "Official Channel",
    description: "Official updates and announcements",
    icon: Megaphone,
  },
] as const;

const HOME_LINKS = [
  { ...LINKS[0], tone: "bg-emerald-50 text-emerald-700" },
  { ...LINKS[1], tone: "bg-sky-50 text-sky-600" },
  {
    href: TELEGRAM_LINKS.social,
    label: "Social Fastwin",
    description: "Join the Fastwin community",
    icon: Users,
    tone: "bg-violet-50 text-violet-600",
  },
];

export function FloatingTelegramButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        aria-label="Open Telegram links"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-[max(1rem,calc(50%_-_194px))] z-30 grid size-12 place-items-center rounded-full bg-gradient-to-b from-[#32b7ef] to-[#168bce] text-white shadow-lg ring-2 ring-white transition-transform active:scale-95"
      >
        <svg viewBox="0 0 24 24" width="27" height="27" fill="currentColor" aria-hidden="true">
          <path d="M2 10.7 20.5 3c1.2-.5 1.8.2 1.5 1.8l-3 15c-.2 1.1-.9 1.4-1.9.7L10 15.2c-.7-.5-.6-1 .1-1.6l7.1-6.5c.5-.5.1-.7-.4-.4L7.5 12.6c-.6.4-1.1.4-1.8.2L2 11.7c-.7-.2-.7-.7 0-1Z" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="telegram-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="fixed inset-0 m-auto max-h-[85dvh] w-[92%] max-w-sm overflow-y-auto overscroll-contain rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/45 backdrop:backdrop-blur-sm dark:bg-slate-900"
      >
        <div>
          <div className="relative overflow-hidden bg-gradient-to-br from-[#20b8ef] via-[#098adc] to-[#175bc4] px-4 pb-5 pt-6 text-center text-white">
            <svg aria-hidden="true" viewBox="0 0 320 64" className="pointer-events-none absolute inset-x-0 top-5 w-full">
              <path d="M-8 51C39 48 87 3 65 10S60 76 140 34M183 31Q236 0 266 42T334 40" fill="none" stroke="white" strokeOpacity=".45" strokeWidth="1.5" strokeDasharray="4 5" strokeLinecap="round" />
            </svg>
            <span className="relative mx-auto grid size-14 place-items-center rounded-full bg-white text-[#128ed9] shadow-lg ring-4 ring-white/20">
              <svg viewBox="0 0 24 24" width="33" height="33" fill="currentColor" aria-hidden="true">
                <path d="M2 10.7 20.5 3c1.2-.5 1.8.2 1.5 1.8l-3 15c-.2 1.1-.9 1.4-1.9.7L10 15.2c-.7-.5-.6-1 .1-1.6l7.1-6.5c.5-.5.1-.7-.4-.4L7.5 12.6c-.6.4-1.1.4-1.8.2L2 11.7c-.7-.2-.7-.7 0-1Z" />
              </svg>
            </span>
            <h2 id="telegram-title" className="mt-3 text-xl font-bold tracking-tight">Fastwin on Telegram</h2>
            <button type="button" aria-label="Close" className="absolute right-2 top-2 grid size-11 place-items-center rounded-full hover:bg-white/20 focus-visible:outline-white" onClick={() => dialog.current?.close()}>
              <X size={20} />
            </button>
          </div>
          <div className="divide-y divide-slate-100 px-3 py-2 dark:divide-slate-800">
            {HOME_LINKS.map(({ href, label, description, icon: Icon, tone }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => dialog.current?.close()}
                className="group flex items-center gap-3 px-1.5 py-4 transition-colors hover:bg-sky-50 focus-visible:outline-sky-500 active:bg-sky-100 dark:hover:bg-slate-800"
              >
                <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${tone}`}>
                  <Icon size={22} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold text-slate-900 dark:text-white">{label}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-slate-600 dark:text-slate-300">{description}</span>
                </span>
                <ArrowUpRight size={19} aria-hidden className="shrink-0 text-slate-400 group-hover:text-sky-600" />
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}

export function TelegramCommunityCard() {
  return (
    <section className="glass-card rounded-xl p-2.5">
      <div className="mb-2">
        <p className="text-xs font-bold text-slate-950 dark:text-white">
          Customer Support
        </p>
        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
          Contact us on Telegram.
        </p>
      </div>


      <TelegramLinks />
    </section>
  );
}

function TelegramLinks() {
  return (
      <div className="grid gap-1.5 sm:grid-cols-2">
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
  );
}
