"use client";

import Link from "next/link";
import { ArrowLeft, Wallet } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { AmountSelector } from "@/src/components/game/AmountSelector";
import { routes } from "@/src/config/routes";
import { formatCurrency } from "@/src/utils/formatCurrency";
import clsx from "clsx";

interface InstantGameShellProps {
  title: string;
  subtitle: string;
  accentClass: string;
  balance: number;
  amount: number;
  onAmountChange: (amount: number) => void;
  isPlaying: boolean;
  canPlay: boolean;
  playLabel: string;
  onPlay: () => void;
  hasResult?: boolean;
  onNewRound?: () => void;
  stageClassName?: string;
  stageOverflow?: "hidden" | "visible";
  /** Stage grows to fill remaining viewport height (Plinko). */
  fillStage?: boolean;
  /** Hide default play button — game renders its own controls in the stage. */
  hidePrimaryAction?: boolean;
  compactBetPanel?: boolean;
  tightLayout?: boolean;
  children: React.ReactNode;
}

export function InstantGameShell({
  title,
  subtitle,
  accentClass,
  balance,
  amount,
  onAmountChange,
  isPlaying,
  canPlay,
  playLabel,
  onPlay,
  hasResult = false,
  onNewRound,
  stageClassName,
  stageOverflow = "hidden",
  fillStage = false,
  hidePrimaryAction = false,
  compactBetPanel = false,
  tightLayout = false,
  children,
}: InstantGameShellProps) {
  return (
    <div
      className={clsx(
        "flex h-full min-h-0 min-w-0 flex-1 flex-col",
        tightLayout ? "gap-[clamp(0.2rem,0.7dvh,0.45rem)]" : "gap-[clamp(0.375rem,1.2dvh,0.75rem)]",
      )}
    >
      <header className={clsx("flex shrink-0 items-center justify-between", tightLayout ? "gap-1" : "gap-1.5")}>
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href={routes.home}
            className={clsx(
              "grid place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-white/70",
              tightLayout ? "h-8 w-8" : "h-9 w-9",
            )}
            aria-label="Back"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0">
            <h1
              className={clsx(
                "truncate font-black text-slate-950 dark:text-white",
                tightLayout ? "text-sm sm:text-base" : "text-base sm:text-lg",
              )}
            >
              {title}
            </h1>
            {subtitle ? (
              <p className="line-clamp-1 text-[10px] leading-snug text-slate-500 sm:line-clamp-2 sm:text-[11px] dark:text-slate-400">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>
        <div className="hidden shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 min-[380px]:flex dark:border-white/10 dark:bg-white/[0.06]">
          <Wallet size={14} className="text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-bold tabular-nums text-slate-950 dark:text-white">{formatCurrency(balance)}</span>
        </div>
      </header>

      <div
        className={clsx(
          "flex min-h-0 flex-1 flex-col",
          tightLayout ? "gap-[clamp(0.2rem,0.7dvh,0.45rem)]" : "gap-[clamp(0.375rem,1.2dvh,0.75rem)]",
        )}
      >
        <div
          className={clsx(
            "min-h-0 flex-1",
            fillStage ? "flex flex-col overflow-hidden" : "overflow-y-auto",
            !fillStage && stageOverflow === "visible" && "overflow-visible",
          )}
        >
          <div
            className={clsx(
              "min-w-0 rounded-2xl border border-slate-900/10 bg-slate-950 text-white shadow-[0_8px_32px_rgba(15,23,42,0.12)] dark:border-white/10",
              fillStage
                ? clsx(
                    "flex h-full min-h-0 flex-col overflow-hidden",
                    tightLayout ? "p-1" : "p-[clamp(0.375rem,1.2dvh,0.75rem)]",
                  )
                : "min-h-[220px] overflow-hidden p-2 sm:p-3",
              stageClassName,
              accentClass,
            )}
          >
            {children}
          </div>
        </div>

        <div
          className={clsx(
            "glass-card shrink-0 rounded-2xl",
            compactBetPanel
              ? "space-y-1 p-[clamp(0.4rem,1.2dvh,0.65rem)]"
              : "space-y-[clamp(0.5rem,1.5dvh,0.75rem)] p-[clamp(0.625rem,1.8dvh,1rem)]",
          )}
        >
          <AmountSelector value={amount} disabled={isPlaying} compact={compactBetPanel} onChange={onAmountChange} />
          {hidePrimaryAction ? null : (
            <div className={clsx("grid gap-2", hasResult && !isPlaying && onNewRound ? "grid-cols-2" : "grid-cols-1")}>
              {hasResult && !isPlaying && onNewRound ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  className={clsx("w-full", fillStage && "min-h-[clamp(2.5rem,5.5dvh,3rem)]")}
                  onClick={onNewRound}
                >
                  New round
                </Button>
              ) : null}
              <Button
                type="button"
                size="lg"
                className={clsx("w-full", fillStage && "min-h-[clamp(2.5rem,5.5dvh,3rem)]")}
                isLoading={isPlaying}
                disabled={!canPlay || isPlaying}
                onClick={onPlay}
              >
                {playLabel}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
