"use client";

import clsx from "clsx";
import { BlackBombIcon } from "@/src/components/instant/BlackBombIcon";
import { CircleDollarSign, Gem, Loader2, Play, RotateCcw, Sparkles } from "lucide-react";

/** Unrevealed tile — neutral, no bomb hint. */
export function BombTileFaceIcon({ className }: { className?: string }) {
  return <Sparkles className={clsx("bomb-sparkle-icon text-white/30", className)} />;
}

export function BombGemIcon({ className, shine }: { className?: string; shine?: boolean }) {
  return (
    <Gem
      className={clsx(
        "text-emerald-50 drop-shadow-[0_0_10px_rgba(52,211,153,0.85)]",
        shine && "bomb-gem-shine",
        className,
      )}
    />
  );
}

export function BombMineIcon({ className, explode }: { className?: string; explode?: boolean }) {
  return <BlackBombIcon burst={explode} pulse={!explode} className={className} />;
}

export function BombMultiplierRing({
  phase,
  multiplier,
  won,
}: {
  phase: "idle" | "active" | "ended";
  multiplier: number;
  won: boolean | null;
}) {
  return (
    <div className="bomb-mult-ring relative grid size-[clamp(2.25rem,7.5dvh,3.25rem)] shrink-0 place-items-center">
      <div className="bomb-mult-ring-glow absolute inset-0 rounded-full" />
      {phase === "active" ? (
        <CircleDollarSign className={clsx("absolute inset-1 text-emerald-400/30", multiplier > 0 && "bomb-coin-spin")} />
      ) : phase === "ended" && won ? (
        <CircleDollarSign className="bomb-coin-pop absolute inset-1 text-emerald-400/45" />
      ) : phase === "ended" ? (
        <BlackBombIcon pulse burst className="absolute inset-1.5 h-full w-full" />
      ) : (
        <Sparkles className="bomb-idle-glow absolute inset-2 text-amber-200/35" />
      )}
      <span
        className={clsx(
          "relative z-10 font-black tabular-nums leading-none text-[clamp(0.95rem,3.2dvh,1.45rem)]",
          phase === "active" && multiplier > 0
            ? "text-emerald-300"
            : phase === "ended" && won
              ? "text-emerald-300"
              : phase === "ended"
                ? "text-red-300"
                : "text-white/35",
        )}
      >
        {phase === "active" || (phase === "ended" && won) ? `${multiplier}×` : phase === "ended" ? "×" : "·"}
      </span>
    </div>
  );
}

export function BombPlayButton({ loading }: { loading?: boolean; disabled?: boolean }) {
  return loading ? (
    <Loader2 className="size-[clamp(1.35rem,4.5dvh,1.75rem)] animate-spin" />
  ) : (
    <Play className="size-[clamp(1.35rem,4.5dvh,1.75rem)] fill-current pl-0.5" />
  );
}

export function BombCashoutButton({ loading, multiplier }: { loading?: boolean; multiplier: number }) {
  if (loading) {
    return <Loader2 className="size-[clamp(1.35rem,4.5dvh,1.75rem)] animate-spin" />;
  }
  return (
    <>
      <CircleDollarSign className="bomb-cashout-icon size-[clamp(1.45rem,4.8dvh,1.85rem)]" />
      {multiplier > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-emerald-500 px-0.5 text-[8px] font-black text-white ring-2 ring-slate-950">
          {multiplier}
        </span>
      ) : null}
    </>
  );
}

export function BombResetButton() {
  return <RotateCcw className="size-[clamp(1.2rem,4dvh,1.5rem)]" />;
}
