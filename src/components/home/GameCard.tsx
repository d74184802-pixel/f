"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { Clock3, Flame, Play, Star, TrendingUp } from "lucide-react";
import toast from "react-hot-toast";
import type { GameBadge, GameDefinition } from "@/src/config/games";
import { GameCardArt } from "@/src/components/home/GameCardArt";

const badgeConfig: Record<
  GameBadge,
  { label: string; className: string; icon: typeof Flame }
> = {
  hot: {
    label: "Hot",
    className: "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-[0_2px_10px_rgba(249,115,22,0.35)]",
    icon: Flame,
  },
  popular: {
    label: "Popular",
    className: "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-[0_2px_10px_rgba(124,58,237,0.3)]",
    icon: TrendingUp,
  },
  trending: {
    label: "Trending",
    className: "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-[0_2px_10px_rgba(245,158,11,0.35)]",
    icon: Star,
  },
};

interface GameCardProps {
  game: GameDefinition;
  delay?: number;
  onClick?: () => void;
}

export function GameCard({ game, delay = 0, onClick }: GameCardProps) {
  const isAvailable = Boolean(game.href);
  const badge = badgeConfig[game.badge];
  const BadgeIcon = badge.icon;

  function handleClick() {
    if (!isAvailable) {
      toast("Coming soon — we're getting this ready for you.", { icon: "🎮" });
      return;
    }

    onClick?.();
  }

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={isAvailable ? { y: -2 } : undefined}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
      aria-label={
        isAvailable ? `Play ${game.title}` : `${game.title} — coming soon`
      }
      className={clsx(
        "group relative flex w-full flex-col overflow-hidden rounded-[1.15rem] bg-white text-left shadow-[0_4px_20px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/90 transition-[box-shadow,ring-color] duration-300",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
        isAvailable
          ? "cursor-pointer hover:shadow-[0_14px_32px_rgba(15,23,42,0.1)] hover:ring-slate-300"
          : "cursor-pointer",
      )}
    >
      <div className="relative h-[10rem] overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]">
          <GameCardArt variant={game.art} dimmed={!isAvailable} />
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent" />

        <span
          className={clsx(
            "absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide backdrop-blur-sm",
            badge.className,
          )}
        >
          <BadgeIcon size={10} strokeWidth={2.5} aria-hidden />
          {badge.label}
        </span>

        {!isAvailable ? (
          <span className="absolute right-2.5 top-2.5 rounded-full border border-white/20 bg-black/40 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
            Soon
          </span>
        ) : null}

        {game.duration ? (
          <span className="absolute left-1/2 top-[40%] inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
            <Clock3 size={10} strokeWidth={2.5} aria-hidden />
            {game.duration}
          </span>
        ) : null}

        <p className="absolute inset-x-0 bottom-2.5 text-center text-[1.05rem] font-black tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
          {game.overlayTitle ?? game.title}
        </p>
      </div>

      <div className="flex flex-col gap-2.5 px-3 py-3">
        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-bold text-slate-900">{game.title}</h3>
          <p className="mt-0.5 line-clamp-1 text-[11px] leading-snug text-slate-500">{game.tagline}</p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <span className="relative flex h-2 w-2 shrink-0">
              {game.live && isAvailable ? (
                <>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </>
              ) : (
                <span className="inline-flex h-2 w-2 rounded-full bg-slate-300" />
              )}
            </span>
            <span className="truncate">{game.live && isAvailable ? "Live now" : "Coming soon"}</span>
          </span>

          <span
            className={clsx(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold transition-colors",
              isAvailable
                ? "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-500 group-hover:text-white"
                : "bg-slate-100 text-slate-400",
            )}
          >
            <Play size={10} className={clsx(isAvailable && "ml-px")} fill="currentColor" strokeWidth={0} aria-hidden />
            {isAvailable ? "Play" : "Wait"}
          </span>
        </div>
      </div>
    </motion.button>
  );
}
