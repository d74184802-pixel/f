"use client";

import clsx from "clsx";
import { Loader2 } from "lucide-react";

interface InstantStageStatusProps {
  phase: "idle" | "playing" | "result";
  idleText: string;
  playingText: string;
  headline?: string;
  detail?: string;
  won?: boolean;
}

export function InstantStageStatus({
  phase,
  idleText,
  playingText,
  headline,
  detail,
  won,
}: InstantStageStatusProps) {
  if (phase === "idle") {
    return (
      <p className="instant-pop-in text-center text-[clamp(0.625rem,1.6dvh,0.75rem)] font-medium leading-snug text-white/85">
        {idleText}
      </p>
    );
  }

  if (phase === "playing") {
    return (
      <div className="flex items-center justify-center gap-1.5 rounded-full bg-black/25 px-[clamp(0.5rem,1.5dvh,0.75rem)] py-[clamp(0.25rem,0.8dvh,0.4rem)] text-[clamp(0.625rem,1.6dvh,0.75rem)] font-semibold text-amber-200">
        <Loader2 size={14} className="size-[clamp(0.75rem,2dvh,0.875rem)] animate-spin" />
        {playingText}
      </div>
    );
  }

  return (
    <div
      className={clsx(
        "instant-pop-in rounded-xl border px-[clamp(0.5rem,1.5dvh,0.75rem)] py-[clamp(0.35rem,1dvh,0.5rem)] text-center",
        won
          ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-50"
          : "border-red-400/30 bg-red-500/15 text-red-50",
      )}
    >
      <p className="text-[clamp(0.75rem,2dvh,0.875rem)] font-bold leading-tight">{headline}</p>
      {detail ? (
        <p className="mt-0.5 text-[clamp(0.6rem,1.6dvh,0.6875rem)] leading-snug opacity-90">{detail}</p>
      ) : null}
    </div>
  );
}
