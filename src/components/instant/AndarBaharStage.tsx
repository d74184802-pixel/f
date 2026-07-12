"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import type { InstantPlayResponse } from "@/src/types/instant.types";

export type AndarBaharSide = "andar" | "bahar";

interface AndarBaharStageProps {
  side: AndarBaharSide;
  onSideChange: (side: AndarBaharSide) => void;
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
  disabled?: boolean;
}

const SIDES: { id: AndarBaharSide; label: string; hindi: string }[] = [
  { id: "andar", label: "Andar", hindi: "अंदर" },
  { id: "bahar", label: "Bahar", hindi: "बाहर" },
];

const SUIT_GLYPH: Record<string, string> = {
  H: "♥",
  D: "♦",
  C: "♣",
  S: "♠",
  h: "♥",
  d: "♦",
  c: "♣",
  s: "♠",
  "♥": "♥",
  "♦": "♦",
  "♣": "♣",
  "♠": "♠",
};

function parseCard(raw: string | null): { rank: string; suit: string; red: boolean } | null {
  if (!raw || raw === "?") return null;
  const cleaned = raw.trim();
  const suitChar = cleaned.slice(-1);
  const suit = SUIT_GLYPH[suitChar] ?? "";
  const rank = (suit ? cleaned.slice(0, -1) : cleaned).toUpperCase() || "?";
  const red = suit === "♥" || suit === "♦";
  return { rank, suit: suit || "♠", red };
}

function PlayingCard({
  face,
  size = "md",
  flipped = false,
  highlight = false,
  dimmed = false,
}: {
  face: string | null;
  size?: "sm" | "md" | "lg";
  flipped?: boolean;
  highlight?: boolean;
  dimmed?: boolean;
}) {
  const parsed = parseCard(face);
  const dims =
    size === "lg"
      ? "h-20 w-[3.6rem] sm:h-24 sm:w-[4.25rem]"
      : size === "sm"
        ? "h-12 w-[2.15rem] sm:h-14 sm:w-10"
        : "h-16 w-11 sm:h-[4.25rem] sm:w-12";

  return (
    <div
      className={clsx(
        "andar-bahar-card relative shrink-0",
        dims,
        highlight && "andar-bahar-card-win",
        dimmed && "opacity-40",
      )}
    >
      <div
        className={clsx(
          "absolute inset-0 rounded-[0.55rem] transition-transform duration-500 [transform-style:preserve-3d]",
          flipped ? "[transform:rotateY(0deg)]" : "[transform:rotateY(180deg)]",
        )}
      >
        <div
          className={clsx(
            "absolute inset-0 flex flex-col justify-between rounded-[0.55rem] border bg-gradient-to-br from-white to-stone-100 p-1 shadow-[0_8px_20px_rgba(0,0,0,0.35)] [backface-visibility:hidden]",
            highlight ? "border-amber-300 ring-2 ring-amber-300/70" : "border-stone-200",
            parsed?.red ? "text-red-600" : "text-slate-900",
          )}
        >
          <div className="leading-none">
            <p className="text-[clamp(0.65rem,1.8dvh,0.8rem)] font-black tracking-tight">{parsed?.rank ?? "?"}</p>
            <p className="text-[clamp(0.55rem,1.5dvh,0.7rem)] leading-none">{parsed?.suit ?? ""}</p>
          </div>
          <p className="self-center text-[clamp(1rem,3dvh,1.4rem)] leading-none">{parsed?.suit ?? "✦"}</p>
          <div className="rotate-180 leading-none">
            <p className="text-[clamp(0.65rem,1.8dvh,0.8rem)] font-black tracking-tight">{parsed?.rank ?? "?"}</p>
            <p className="text-[clamp(0.55rem,1.5dvh,0.7rem)] leading-none">{parsed?.suit ?? ""}</p>
          </div>
        </div>

        <div className="absolute inset-0 rounded-[0.55rem] border border-red-900/40 bg-[linear-gradient(135deg,#7f1d1d_0%,#450a0a_100%)] p-[2px] shadow-[0_8px_20px_rgba(0,0,0,0.35)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div
            className="h-full w-full rounded-[0.4rem] border border-amber-200/25"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(251,191,36,0.18) 0 2px, transparent 2px 7px), repeating-linear-gradient(-45deg, rgba(251,191,36,0.12) 0 2px, transparent 2px 7px)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

function SideZone({
  side,
  selected,
  isWinner,
  isPlaying,
  revealed,
  joker,
  locked,
  onSelect,
}: {
  side: AndarBaharSide;
  selected: boolean;
  isWinner: boolean;
  isPlaying: boolean;
  revealed: boolean;
  joker: string | null;
  locked: boolean;
  onSelect: () => void;
}) {
  const meta = SIDES.find((s) => s.id === side)!;
  const showMatch = Boolean(joker && isWinner && (revealed || isPlaying));

  return (
    <button
      type="button"
      disabled={locked}
      onClick={onSelect}
      className={clsx(
        "relative flex min-h-[8.75rem] flex-1 flex-col items-center justify-between gap-1.5 rounded-2xl border px-1.5 pb-2 pt-2 transition active:scale-[0.98] disabled:cursor-not-allowed sm:min-h-[9.5rem] sm:px-2 sm:pb-2.5 sm:pt-2.5",
        isWinner
          ? "border-amber-300/55 bg-amber-400/15 shadow-[inset_0_0_24px_rgba(251,191,36,0.14)]"
          : selected
            ? side === "andar"
              ? "border-sky-300/50 bg-sky-500/20"
              : "border-rose-300/50 bg-rose-500/20"
            : "border-white/12 bg-black/25 hover:bg-black/35",
      )}
    >
      <span
        className={clsx(
          "rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider sm:text-[10px]",
          side === "andar" ? "bg-sky-500/30 text-sky-100" : "bg-rose-500/30 text-rose-100",
        )}
      >
        {meta.label}
      </span>

      <div className="relative flex h-20 w-full items-end justify-center sm:h-[5.25rem]">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="absolute bottom-0"
            style={{
              transform: `translate(${(i - 0.5) * 5}px, ${-i * 3}px) rotate(${(i - 0.5) * 5}deg)`,
              zIndex: i,
            }}
          >
            <div
              className={clsx(isPlaying && "andar-bahar-deal")}
              style={{ animationDelay: `${side === "andar" ? i * 140 : 70 + i * 140}ms` }}
            >
              <PlayingCard face={null} size="sm" flipped={false} dimmed={i === 0} />
            </div>
          </div>
        ))}

        {showMatch ? (
          <div className="absolute bottom-0 z-20 andar-bahar-reveal">
            <PlayingCard face={joker} size="md" flipped highlight />
          </div>
        ) : null}
      </div>

      <div className="flex w-full flex-col items-center gap-0.5">
        <span className="text-[9px] font-semibold text-white/45">{meta.hindi}</span>
        <span
          className={clsx(
            "rounded-full px-2 py-0.5 text-[9px] font-black sm:text-[10px]",
            selected || isWinner ? "bg-amber-300/90 text-amber-950" : "bg-white/10 text-amber-100",
          )}
        >
          {isWinner ? "Won · 1.96×" : selected ? "Selected · 1.96×" : "1.96×"}
        </span>
      </div>
    </button>
  );
}

export function AndarBaharStage({ side, onSideChange, isPlaying, result, disabled }: AndarBaharStageProps) {
  const revealed = Boolean(result && !isPlaying);
  const joker = typeof result?.outcome.joker === "string" ? result.outcome.joker : null;
  const winningSide = typeof result?.outcome.winningSide === "string" ? result.outcome.winningSide : null;
  const locked = Boolean(disabled || isPlaying || revealed);
  const [dealTick, setDealTick] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    setDealTick((t) => t + 1);
  }, [isPlaying]);

  return (
    <div className="relative flex w-full flex-col gap-2.5 sm:gap-3">
      <div
        className="pointer-events-none absolute inset-0 rounded-xl"
        style={{
          background:
            "radial-gradient(ellipse 90% 70% at 50% 30%, rgba(16,185,129,0.16), transparent 55%)",
        }}
      />

      {/* Status */}
      <div className="relative z-10 flex shrink-0 items-center justify-center px-0.5">
        {revealed && result ? (
          <div
            className={clsx(
              "instant-pop-in w-full rounded-xl border px-3 py-2 text-center backdrop-blur-sm",
              result.won
                ? "border-emerald-400/40 bg-emerald-950/55 text-emerald-50"
                : "border-red-400/30 bg-red-950/50 text-red-50",
            )}
          >
            <p className="text-sm font-black tracking-tight">{getInstantResultHeadline(result)}</p>
            <p className="mt-0.5 text-[11px] leading-snug opacity-90">
              {getInstantResultDetail("andar-bahar", result)}
            </p>
          </div>
        ) : isPlaying ? (
          <div className="flex items-center gap-2 rounded-full border border-amber-300/25 bg-black/35 px-3 py-1.5 text-[11px] font-semibold text-amber-100">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-300" />
            </span>
            Dealing…
          </div>
        ) : (
          <p className="text-center text-[11px] font-medium leading-snug text-emerald-50/75">
            Tap a side · Joker decides · <span className="font-bold text-amber-200">1.96×</span>
          </p>
        )}
      </div>

      {/* Table — height follows content */}
      <div
        key={dealTick}
        className="relative z-10 flex w-full flex-col gap-2.5 rounded-[1.15rem] border border-emerald-500/20 p-2.5 sm:gap-3 sm:p-3.5"
        style={{
          background: "linear-gradient(165deg, #0a5c3a 0%, #064e32 45%, #033825 100%)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -14px 30px rgba(0,0,0,0.3)",
        }}
      >
        <div className="grid w-full grid-cols-[1fr_auto_1fr] items-stretch gap-1.5 sm:gap-3">
          <SideZone
            side="andar"
            selected={side === "andar"}
            isWinner={winningSide === "andar"}
            isPlaying={Boolean(isPlaying)}
            revealed={revealed}
            joker={joker}
            locked={locked}
            onSelect={() => onSideChange("andar")}
          />

          <div className="flex w-[4.25rem] flex-col items-center justify-center gap-1.5 self-center sm:w-[5rem]">
            <span className="rounded-full bg-black/35 px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.14em] text-amber-200/90">
              Joker
            </span>
            <div
              className={clsx(
                isPlaying && "andar-bahar-deal",
                (revealed || (isPlaying && joker)) && "andar-bahar-reveal",
              )}
            >
              <PlayingCard
                face={joker}
                size="lg"
                flipped={Boolean(joker && (revealed || isPlaying))}
                highlight={Boolean(revealed && joker)}
              />
            </div>
          </div>

          <SideZone
            side="bahar"
            selected={side === "bahar"}
            isWinner={winningSide === "bahar"}
            isPlaying={Boolean(isPlaying)}
            revealed={revealed}
            joker={joker}
            locked={locked}
            onSelect={() => onSideChange("bahar")}
          />
        </div>
      </div>
    </div>
  );
}
