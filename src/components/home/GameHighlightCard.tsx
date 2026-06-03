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
  borderClass: string;
  gradientClass: string;
  glowClass: string;
  iconClass: string;
  onClick: () => void;
  delay?: number;
  compact?: boolean;
}

export function GameHighlightCard({
  title,
  subtitle,
  description,
  badge,
  icon: Icon,
  accentClass,
  borderClass,
  gradientClass,
  glowClass,
  iconClass,
  onClick,
  delay = 0,
  compact = false,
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
        "group relative flex w-full flex-col overflow-hidden rounded-2xl border p-3.5 text-left transition",
        compact ? "min-h-[132px]" : "min-h-[148px] p-4",
        borderClass,
        "bg-slate-950/60 hover:brightness-110",
        glowClass,
      )}
    >
      <div
        className={clsx(
          "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-100 transition group-hover:opacity-100",
          gradientClass,
        )}
      />
      <div className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-6 -left-6 h-20 w-20 rounded-full bg-black/30 blur-2xl" />

      <div className="relative flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-1.5">
          <span
            className={clsx(
              "inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide sm:text-[10px]",
              accentClass,
            )}
          >
            {badge}
          </span>
          <span
            className={clsx(
              "grid shrink-0 place-items-center rounded-xl border backdrop-blur-sm",
              compact ? "h-9 w-9" : "h-11 w-11",
              iconClass,
            )}
          >
            <Icon size={compact ? 18 : 22} className="-rotate-12" />
          </span>
        </div>

        <div className="mt-2.5 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-white/55 sm:text-[11px]">
            {subtitle}
          </p>
          <h2 className={clsx("mt-0.5 font-black text-white", compact ? "text-base sm:text-lg" : "text-xl")}>
            {title}
          </h2>
          {!compact ? (
            <p className="mt-2 text-xs leading-relaxed text-slate-200/85">{description}</p>
          ) : null}
        </div>

        <span
          className={clsx(
            "mt-3 inline-flex items-center gap-1 font-bold text-white",
            compact ? "text-xs sm:text-sm" : "text-sm",
          )}
        >
          Play now
          <ArrowRight size={compact ? 14 : 16} className="transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </motion.button>
  );
}
