"use client";

import clsx from "clsx";
import { Clock3, Flame, Play, Star, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link, { useLinkStatus } from "next/link";
import {
  BombIcon3D,
  DiceIcon3D,
  HorseRacingIcon3D,
  MonopolyIcon3D,
  PlinkoIcon3D,
  TeenPattiIcon3D,
  WheelIcon3D,
} from "@/src/components/home/fastwin/FastwinIcons3D";
import type { GameBadge } from "@/src/config/games";

export type FastwinGameVariant =
  | "aviator"
  | "fast-parity"
  | "bomb"
  | "dice"
  | "plinko"
  | "wheel"
  | "roulette"
  | "andar-bahar"
  | "teen-patti"
  | "horse-racing"
  | "monopoly";

interface FastwinGameCardProps {
  variant: FastwinGameVariant;
  title: string;
  overlayTitle?: string;
  tagline: string;
  badge: GameBadge;
  duration?: string;
  live?: boolean;
  href?: string;
  onClick?: () => void;
}

const BADGE_CONFIG: Record<
  GameBadge,
  { label: string; style: React.CSSProperties; className: string; icon: typeof Flame }
> = {
  hot: {
    label: "Hot",
    style: { background: "linear-gradient(to right, #f97316, #f43f5e)" },
    className: "text-white",
    icon: Flame,
  },
  popular: {
    label: "Popular",
    style: { background: "linear-gradient(to right, #7c3aed, #4f46e5)" },
    className: "text-white",
    icon: TrendingUp,
  },
  trending: {
    label: "Trending",
    style: { background: "linear-gradient(to right, #f59e0b, #f97316)" },
    className: "text-white",
    icon: Star,
  },
};

function NavigationIndicator() {
  const { pending } = useLinkStatus();
  return pending ? <span role="status" className="absolute inset-0 z-20 grid place-items-center rounded-[1.15rem] bg-slate-950/50 text-sm font-bold text-white"><span className="rounded-full bg-slate-900/80 px-4 py-2">Loading…</span></span> : null;
}

const HERO_STYLES: Record<
  FastwinGameVariant,
  { gradient: string; titleAccent: string; iconSize: number }
> = {
  aviator: {
    gradient: "linear-gradient(145deg, #1e1145 0%, #312e81 52%, #0f172a 100%)",
    titleAccent: "text-slate-900",
    iconSize: 108,
  },
  "fast-parity": {
    gradient: "linear-gradient(145deg, #6d28d9 0%, #7c3aed 50%, #5b21b6 100%)",
    titleAccent: "text-violet-700",
    iconSize: 96,
  },
  bomb: {
    gradient: "linear-gradient(145deg, #0f766e 0%, #14b8a6 48%, #115e59 100%)",
    titleAccent: "text-slate-900",
    iconSize: 100,
  },
  dice: {
    gradient: "linear-gradient(145deg, #1e3a8a 0%, #2563eb 50%, #1d4ed8 100%)",
    titleAccent: "text-slate-900",
    iconSize: 96,
  },
  plinko: {
    gradient: "linear-gradient(145deg, #134e4a 0%, #0d9488 50%, #115e59 100%)",
    titleAccent: "text-slate-900",
    iconSize: 96,
  },
  wheel: {
    gradient: "#218cf3",
    titleAccent: "text-slate-900",
    iconSize: 96,
  },
  roulette: {
    gradient: "linear-gradient(145deg, #7f1d1d 0%, #b91c1c 50%, #450a0a 100%)",
    titleAccent: "text-slate-900",
    iconSize: 100,
  },
  "andar-bahar": {
    gradient: "linear-gradient(145deg, #ea580c 0%, #f97316 50%, #c2410c 100%)",
    titleAccent: "text-slate-900",
    iconSize: 100,
  },
  "teen-patti": {
    gradient: "linear-gradient(145deg, #d97706 0%, #f59e0b 50%, #b45309 100%)",
    titleAccent: "text-slate-900",
    iconSize: 100,
  },
  "horse-racing": {
    gradient: "linear-gradient(145deg, #0d9488 0%, #14b8a6 50%, #134e4a 100%)",
    titleAccent: "text-slate-900",
    iconSize: 100,
  },
  monopoly: {
    gradient: "linear-gradient(145deg, #4c1d95 0%, #7c3aed 50%, #5b21b6 100%)",
    titleAccent: "text-slate-900",
    iconSize: 100,
  },
};

const HERO_IMAGES: Partial<Record<FastwinGameVariant, string>> = {
  aviator: "/images/crash.png",
  "fast-parity": "/images/FP.png",
  "andar-bahar": "/images/andarbahar.png",
  roulette: "/images/roulette.jpg",
};

const GAME_ICONS: Partial<
  Record<
    FastwinGameVariant,
    React.ComponentType<{ className?: string; size?: number; animated?: boolean }>
  >
> = {
  bomb: BombIcon3D,
  dice: DiceIcon3D,
  plinko: PlinkoIcon3D,
  wheel: WheelIcon3D,
  "teen-patti": TeenPattiIcon3D,
  "horse-racing": HorseRacingIcon3D,
  monopoly: MonopolyIcon3D,
};

export function FastwinGameCard({
  variant,
  title,
  overlayTitle,
  tagline,
  badge,
  duration,
  live = true,
  href,
  onClick,
}: FastwinGameCardProps) {
  const heroImage = HERO_IMAGES[variant];
  const Icon = GAME_ICONS[variant];
  const hero = HERO_STYLES[variant];
  const badgeMeta = BADGE_CONFIG[badge];
  const BadgeIcon = badgeMeta.icon;
  const heroLabel = overlayTitle ?? title;
  const showImageTitle = variant === "roulette";

  const cardClassName = clsx(
        "home-game-card group relative flex w-full min-w-0 flex-col overflow-hidden rounded-[1.15rem] bg-white text-left",
        "shadow-[0_4px_20px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/90",
        "transition-[transform,box-shadow] duration-300 active:scale-[0.97]",
        "hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(15,23,42,0.18)] hover:ring-slate-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500",
      );
  const content = <>
      <div
        className="relative aspect-square w-full shrink-0 overflow-hidden"
        style={heroImage ? undefined : { background: hero.gradient }}
      >
        {heroImage ? (
          <Image
            src={heroImage}
            alt={heroLabel}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            loading={variant === "fast-parity" ? "eager" : "lazy"}
            className="object-cover object-center transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.22),transparent_55%)]"
            aria-hidden
          />
        )}

        <span
          className={clsx(
            "absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide",
            badgeMeta.className,
          )}
          style={badgeMeta.style}
        >
          <BadgeIcon size={10} strokeWidth={2.5} aria-hidden />
          {badgeMeta.label}
        </span>

        {!heroImage && duration ? (
          <span
            className="absolute left-1/2 top-[38%] z-10 inline-flex -translate-x-1/2 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold text-white"
            style={{ backgroundColor: "rgba(0,0,0,0.45)", border: "1px solid rgba(255,255,255,0.15)" }}
          >
            <Clock3 size={10} strokeWidth={2.5} aria-hidden />
            {duration}
          </span>
        ) : null}

        {!heroImage && Icon ? (
          <div className="absolute inset-0 z-[1] flex items-center justify-center px-2 pb-7 pt-8">
            <Icon
              size={hero.iconSize}
              animated
              className="mx-auto block max-h-[6.25rem] max-w-full shrink-0 drop-shadow-[0_10px_20px_rgba(0,0,0,0.35)] transition duration-300 group-hover:scale-105 sm:max-h-[6.75rem]"
            />
          </div>
        ) : null}

        {showImageTitle ? (
          <p className="absolute inset-x-0 bottom-2 z-10 text-center text-[1.05rem] font-black tracking-tight text-white/95 drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]">
            {heroLabel}
          </p>
        ) : null}

        {!heroImage ? (
          <p className="absolute inset-x-0 bottom-2 z-10 text-center text-[1.05rem] font-black tracking-tight text-white/95 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">
            {heroLabel}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2 px-3 py-3">
        <div className="min-w-0">
          <h3 className={clsx("text-base font-bold text-slate-900 md:text-xl", hero.titleAccent)}>{title}</h3>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 md:text-base">{tagline}</p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <span
              className={clsx(
                "inline-flex h-2 w-2 shrink-0 rounded-full",
                live ? "bg-emerald-500" : "bg-slate-300",
              )}
            />
            <span className="truncate">{live ? "Live" : "Soon"}</span>
          </span>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-500 transition-colors group-hover:border-emerald-200 group-hover:bg-emerald-50 group-hover:text-emerald-700">
            <Play size={10} className="ml-px" fill="currentColor" strokeWidth={0} aria-hidden />
          </span>
        </div>
      </div>
    </>;
  if (href) return <Link href={href} prefetch className={cardClassName}>{content}<NavigationIndicator /></Link>;
  return <button type="button" onClick={onClick} className={cardClassName}>{content}</button>;
}
