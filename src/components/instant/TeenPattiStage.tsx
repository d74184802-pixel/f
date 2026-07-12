"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import type { InstantPlayResponse } from "@/src/types/instant.types";

/** API side key — keep `"Beter"` for backend compatibility. */
export type TeenPattiSide = "player" | "Beter";

interface TeenPattiStageProps {
  bet: TeenPattiSide;
  onBetChange: (bet: TeenPattiSide) => void;
  isPlaying?: boolean;
  result?: InstantPlayResponse | null;
  disabled?: boolean;
}

const SIDES: { id: TeenPattiSide; label: string; hint: string }[] = [
  { id: "player", label: "Player", hint: "Your hand" },
  { id: "Beter", label: "Dealer", hint: "House hand" },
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
  flipped = false,
  highlight = false,
  delayMs = 0,
  deal = false,
}: {
  face: string | null;
  flipped?: boolean;
  highlight?: boolean;
  delayMs?: number;
  deal?: boolean;
}) {
  const parsed = parseCard(face);

  return (
    <div
      className={clsx(
        "teen-patti-card relative h-[4.25rem] w-[2.95rem] shrink-0 sm:h-[4.75rem] sm:w-[3.25rem]",
        highlight && "teen-patti-card-win",
        deal && "teen-patti-deal",
      )}
      style={deal ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      <div
        className={clsx(
          "absolute inset-0 rounded-[0.5rem] transition-transform duration-500 [transform-style:preserve-3d]",
          flipped ? "[transform:rotateY(0deg)]" : "[transform:rotateY(180deg)]",
        )}
      >
        <div
          className={clsx(
            "absolute inset-0 flex flex-col justify-between rounded-[0.5rem] border bg-gradient-to-br from-white to-stone-100 p-1 shadow-[0_8px_18px_rgba(0,0,0,0.4)] [backface-visibility:hidden]",
            highlight ? "border-amber-300 ring-2 ring-amber-300/70" : "border-stone-200",
            parsed?.red ? "text-red-600" : "text-slate-900",
          )}
        >
          <div className="leading-none">
            <p className="text-[0.7rem] font-black tracking-tight sm:text-[0.75rem]">{parsed?.rank ?? "?"}</p>
            <p className="text-[0.6rem] leading-none">{parsed?.suit ?? ""}</p>
          </div>
          <p className="self-center text-[1.15rem] leading-none sm:text-[1.25rem]">{parsed?.suit ?? "✦"}</p>
          <div className="rotate-180 leading-none">
            <p className="text-[0.7rem] font-black tracking-tight sm:text-[0.75rem]">{parsed?.rank ?? "?"}</p>
            <p className="text-[0.6rem] leading-none">{parsed?.suit ?? ""}</p>
          </div>
        </div>

        <div className="absolute inset-0 rounded-[0.5rem] border border-amber-900/35 bg-[linear-gradient(145deg,#78350f_0%,#451a03_100%)] p-[2px] shadow-[0_8px_18px_rgba(0,0,0,0.4)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div
            className="h-full w-full rounded-[0.35rem] border border-amber-200/20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(251,191,36,0.2) 0 2px, transparent 2px 6px), repeating-linear-gradient(-45deg, rgba(251,191,36,0.12) 0 2px, transparent 2px 6px)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

function HandSeat({
  side,
  cards,
  selected,
  isWinner,
  isPlaying,
  revealed,
  locked,
  onSelect,
}: {
  side: TeenPattiSide;
  cards: string[];
  selected: boolean;
  isWinner: boolean;
  isPlaying: boolean;
  revealed: boolean;
  locked: boolean;
  onSelect: () => void;
}) {
  const meta = SIDES.find((s) => s.id === side)!;
  const showFaces = revealed || (isPlaying && cards.length > 0);
  const displayCards = showFaces && cards.length ? cards : [null, null, null];

  return (
    <button
      type="button"
      disabled={locked}
      onClick={onSelect}
      className={clsx(
        "relative flex flex-1 flex-col items-center gap-2 rounded-2xl border px-2 pb-2.5 pt-2.5 transition active:scale-[0.98] disabled:cursor-not-allowed sm:px-2.5",
        isWinner
          ? "border-amber-300/55 bg-amber-400/15 shadow-[inset_0_0_24px_rgba(251,191,36,0.14)]"
          : selected
            ? side === "player"
              ? "border-sky-300/50 bg-sky-500/18"
              : "border-rose-300/50 bg-rose-500/18"
            : "border-white/12 bg-black/25 hover:bg-black/35",
      )}
    >
      <div className="flex w-full items-center justify-between gap-1">
        <span
          className={clsx(
            "rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider sm:text-[10px]",
            side === "player" ? "bg-sky-500/30 text-sky-100" : "bg-rose-500/30 text-rose-100",
          )}
        >
          {meta.label}
        </span>
        <span className="text-[9px] font-medium text-white/45">{meta.hint}</span>
      </div>

      <div className="flex items-end justify-center gap-1 sm:gap-1.5">
        {displayCards.map((card, index) => (
          <div
            key={index}
            style={{
              transform: `translateY(${Math.abs(index - 1) * 2}px) rotate(${(index - 1) * 6}deg)`,
            }}
          >
            <PlayingCard
              face={typeof card === "string" ? card : null}
              flipped={showFaces}
              highlight={isWinner && revealed}
              deal={isPlaying}
              delayMs={side === "player" ? index * 120 : 80 + index * 120}
            />
          </div>
        ))}
      </div>

      <span
        className={clsx(
          "rounded-full px-2.5 py-0.5 text-[9px] font-black sm:text-[10px]",
          isWinner || selected ? "bg-amber-300/90 text-amber-950" : "bg-white/10 text-amber-100",
        )}
      >
        {isWinner ? "Won · 1.96×" : selected ? "Selected · 1.96×" : "1.96×"}
      </span>
    </button>
  );
}

export function TeenPattiStage({ bet, onBetChange, isPlaying, result, disabled }: TeenPattiStageProps) {
  const revealed = Boolean(result && !isPlaying);
  const winner = typeof result?.outcome.winner === "string" ? result.outcome.winner : null;
  const playerCards = Array.isArray(result?.outcome.playerCards)
    ? (result!.outcome.playerCards as string[])
    : [];
  const dealerCards = Array.isArray(result?.outcome.BeterCards)
    ? (result!.outcome.BeterCards as string[])
    : [];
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
            "radial-gradient(ellipse 90% 70% at 50% 28%, rgba(217,119,6,0.18), transparent 55%)",
        }}
      />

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
              {getInstantResultDetail("teen-patti", result)}
            </p>
          </div>
        ) : isPlaying ? (
          <div className="flex items-center gap-2 rounded-full border border-amber-300/25 bg-black/35 px-3 py-1.5 text-[11px] font-semibold text-amber-100">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-300" />
            </span>
            Dealing hands…
          </div>
        ) : (
          <p className="text-center text-[11px] font-medium leading-snug text-amber-50/75">
            Tap a seat · strongest 3-card hand · <span className="font-bold text-amber-200">1.96×</span>
          </p>
        )}
      </div>

      <div
        key={dealTick}
        className="relative z-10 flex w-full flex-col gap-2.5 rounded-[1.15rem] border border-amber-500/20 p-2.5 sm:gap-3 sm:p-3.5"
        style={{
          background: "linear-gradient(165deg, #7c2d12 0%, #5c1a0a 42%, #2a0f08 100%)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -14px 30px rgba(0,0,0,0.35)",
        }}
      >
        <div className="flex items-center justify-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-200/35 bg-gradient-to-br from-amber-200 to-amber-500 text-[10px] font-black text-amber-950 shadow-[0_4px_12px_rgba(0,0,0,0.35)]">
            TP
          </div>
        </div>

        <div className="grid w-full grid-cols-[1fr_auto_1fr] items-stretch gap-1.5 sm:gap-2.5">
          <HandSeat
            side="player"
            cards={playerCards}
            selected={bet === "player"}
            isWinner={winner === "player"}
            isPlaying={Boolean(isPlaying)}
            revealed={revealed}
            locked={locked}
            onSelect={() => onBetChange("player")}
          />

          <div className="flex w-8 flex-col items-center justify-center self-center sm:w-10">
            <span className="rounded-full bg-black/40 px-1.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] text-amber-200/90">
              VS
            </span>
          </div>

          <HandSeat
            side="Beter"
            cards={dealerCards}
            selected={bet === "Beter"}
            isWinner={winner === "Beter"}
            isPlaying={Boolean(isPlaying)}
            revealed={revealed}
            locked={locked}
            onSelect={() => onBetChange("Beter")}
          />
        </div>
      </div>
    </div>
  );
}
