import Image from "next/image";
import { Wrench } from "lucide-react";

export function MaintenanceScreen() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-slate-100 px-4 py-10 dark:bg-slate-950">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,var(--page-glow-one),transparent_45%),radial-gradient(circle_at_80%_0%,var(--page-glow-two),transparent_40%)]"
      />

      <div className="glass-card relative z-10 w-full max-w-md rounded-2xl border border-slate-200/80 p-8 text-center shadow-xl dark:border-white/10">
        <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400/20 to-violet-500/20 ring-1 ring-emerald-400/30">
          <Image
            src="/icons/bigwin_round_logo.png"
            alt="BigWin"
            width={56}
            height={56}
            className="h-14 w-14 rounded-full object-cover"
            priority
          />
        </div>

        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-400/15 text-amber-500 dark:text-amber-300">
          <Wrench size={22} aria-hidden />
        </div>

        <h1 className="text-2xl font-black tracking-tight text-slate-950 dark:text-white">
          We&apos;ll be back soon
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          BigWin is undergoing scheduled maintenance. We&apos;re improving the experience and will be
          online again shortly.
        </p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-left dark:border-white/10 dark:bg-white/[0.04]">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            What to expect
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <li>• Games and wallet are temporarily paused</li>
            <li>• Your balance and history are safe</li>
            <li>• Please check back in a little while</li>
          </ul>
        </div>

        <p className="mt-6 text-xs text-slate-500 dark:text-slate-500">
          Thank you for your patience.
        </p>
      </div>
    </div>
  );
}
