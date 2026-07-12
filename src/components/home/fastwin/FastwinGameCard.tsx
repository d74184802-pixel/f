"use client";

import clsx from "clsx";
import {
  AndarBaharIcon3D,
  AviatorIcon3D,
  BombIcon3D,
  DiceIcon3D,
  HorseRacingIcon3D,
  MonopolyIcon3D,
  ParityIcon3D,
  PlinkoIcon3D,
  RouletteIcon3D,
  TeenPattiIcon3D,
  WheelIcon3D,
} from "@/src/components/home/fastwin/FastwinIcons3D";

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
  duration: string;
  onClick?: () => void;
}

const CARD_STYLES: Record<
  FastwinGameVariant,
  { gradient: string; shadow: string; titleClass: string; iconSize?: number }
> = {
  aviator: {
    gradient: "linear-gradient(145deg, #ff6b4a 0%, #c4458b 48%, #5b4b9a 100%)",
    shadow: "0 8px 22px rgba(196, 69, 139, 0.35)",
    titleClass: "text-white",
    iconSize: 96,
  },
  "fast-parity": {
    gradient: "linear-gradient(145deg, #34d399 0%, #10b981 52%, #059669 100%)",
    shadow: "0 8px 22px rgba(16, 185, 129, 0.32)",
    titleClass: "text-white",
    iconSize: 72,
  },
  bomb: {
    gradient: "linear-gradient(145deg, #fb7185 0%, #ef4444 50%, #b91c1c 100%)",
    shadow: "0 8px 22px rgba(239, 68, 68, 0.34)",
    titleClass: "text-white",
    iconSize: 72,
  },
  dice: {
    gradient: "linear-gradient(145deg, #c4b5fd 0%, #8b5cf6 48%, #6d28d9 100%)",
    shadow: "0 8px 22px rgba(139, 92, 246, 0.34)",
    titleClass: "text-white",
    iconSize: 72,
  },
  plinko: {
    gradient: "linear-gradient(145deg, #5eead4 0%, #14b8a6 48%, #0e7490 100%)",
    shadow: "0 8px 22px rgba(20, 184, 166, 0.34)",
    titleClass: "text-white",
    iconSize: 72,
  },
  wheel: {
    gradient: "linear-gradient(145deg, #bef264 0%, #84cc16 45%, #65a30d 100%)",
    shadow: "0 8px 22px rgba(132, 204, 22, 0.34)",
    titleClass: "text-white",
    iconSize: 72,
  },
  roulette: {
    gradient: "linear-gradient(145deg, #f87171 0%, #b91c1c 50%, #450a0a 100%)",
    shadow: "0 8px 22px rgba(185, 28, 28, 0.34)",
    titleClass: "text-white",
    iconSize: 76,
  },
  "andar-bahar": {
    gradient: "linear-gradient(145deg, #38bdf8 0%, #2563eb 50%, #1e3a8a 100%)",
    shadow: "0 8px 22px rgba(37, 99, 235, 0.34)",
    titleClass: "text-white",
    iconSize: 76,
  },
  "teen-patti": {
    gradient: "linear-gradient(145deg, #fbbf24 0%, #d97706 50%, #78350f 100%)",
    shadow: "0 8px 22px rgba(217, 119, 6, 0.34)",
    titleClass: "text-white",
    iconSize: 76,
  },
  "horse-racing": {
    gradient: "linear-gradient(145deg, #34d399 0%, #0d9488 50%, #134e4a 100%)",
    shadow: "0 8px 22px rgba(13, 148, 136, 0.34)",
    titleClass: "text-white",
    iconSize: 76,
  },
  monopoly: {
    gradient: "linear-gradient(145deg, #a78bfa 0%, #7c3aed 50%, #4c1d95 100%)",
    shadow: "0 8px 22px rgba(124, 58, 237, 0.34)",
    titleClass: "text-white",
    iconSize: 76,
  },
};

const GAME_ICONS: Record<
  FastwinGameVariant,
  React.ComponentType<{ className?: string; size?: number; animated?: boolean }>
> = {
  aviator: AviatorIcon3D,
  "fast-parity": ParityIcon3D,
  bomb: BombIcon3D,
  dice: DiceIcon3D,
  plinko: PlinkoIcon3D,
  wheel: WheelIcon3D,
  roulette: RouletteIcon3D,
  "andar-bahar": AndarBaharIcon3D,
  "teen-patti": TeenPattiIcon3D,
  "horse-racing": HorseRacingIcon3D,
  monopoly: MonopolyIcon3D,
};

function DurationBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={clsx(
        "rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white backdrop-blur-sm",
        className,
      )}
    >
      {label}
    </span>
  );
}

export function FastwinGameCard({ variant, title, duration, onClick }: FastwinGameCardProps) {
  const Icon = GAME_ICONS[variant];
  const style = CARD_STYLES[variant];

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex h-[8.75rem] w-full flex-col overflow-hidden rounded-[1.1rem] text-left transition active:scale-[0.98]"
      style={{
        background: style.gradient,
        boxShadow: style.shadow,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,255,255,0.28),transparent_42%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl transition duration-500 group-hover:scale-125 group-hover:bg-white/15"
        aria-hidden
      />

      <div className="home-icon-stage relative flex min-h-0 flex-1 items-center justify-center px-2 pt-1">
        <Icon
          size={style.iconSize}
          animated
          className="drop-shadow-[0_8px_16px_rgba(0,0,0,0.28)] transition duration-300 group-hover:scale-105"
        />
        <DurationBadge label={duration} className="absolute right-2 top-2" />
      </div>
      <p
        className={clsx(
          "relative pb-2.5 text-center text-[15px] font-black tracking-[0.08em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]",
          style.titleClass,
        )}
      >
        {title}
      </p>
    </button>
  );
}
