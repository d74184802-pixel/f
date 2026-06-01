"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { ArrowRight, type LucideIcon } from "lucide-react";

interface GameHighlightCardProps {
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  icon: LucideIcon;
  accentClass: string;
  gradientClass: string;
  glowClass: string;
  onClick: () => void;
  delay?: number;
}

export function GameHighlightCard({
  title,
  subtitle,
  description,
  badge,
  icon: Icon,
  accentClass,
  gradientClass,
  glowClass,
  onClick,
  delay = 0,
}: GameHighlightCardProps) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={clsx(
        "group relative flex min-h-[148px] w-full flex-col overflow-hidden rounded-2xl border p-4 text-left transition",
        "border-white/10 bg-slate-950/40 hover:border-white/20",
        glowClass,
      )}
    >
      <div
        className={clsx(
          "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-90 transition group-hover:opacity-100",
          gradientClass,
        )}
      />
      <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10 blur-2xl" />

      <div className="relative flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <span
            className={clsx(
              "inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
              accentClass,
            )}
          >
            {badge}
          </span>
          <span
            className={clsx(
              "grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/15 bg-black/25 backdrop-blur-sm",
              accentClass,
            )}
          >
            <Icon size={22} />
          </span>
        </div>

        <div className="mt-3 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/50">{subtitle}</p>
          <h2 className="mt-0.5 text-xl font-black text-white">{title}</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300/90">{description}</p>
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-white">
          Play now
          <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </motion.button>
  );
}
