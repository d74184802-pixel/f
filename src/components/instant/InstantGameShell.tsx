"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Wallet } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { AmountSelector } from "@/src/components/game/AmountSelector";
import { InstantBetModal } from "@/src/components/instant/InstantBetModal";
import { routes } from "@/src/config/routes";
import { GameOrdersSection } from "@/src/components/game/orders/GameOrdersSection";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { GameOrdersGameId } from "@/src/types/gameOrders.types";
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
  /** Let the stage grow taller when orders panel is shown (Plinko). */
  expandStageWithOrders?: boolean;
  /** Smaller orders panel — frees vertical space for the game board. */
  compactOrders?: boolean;
  /** Open bet amount modal before play (default for all instant games). */
  betViaModal?: boolean;
  betModalTitle?: string;
  /** Stage renders its own bet controls — skip the shell bet panel entirely (Bomb). */
  hideBetPanel?: boolean;
  /** Let content grow past the viewport and scroll (Bomb). */
  scrollableLayout?: boolean;
  /** When scrollable, size stage to content instead of a tall min-height. */
  hugStageContent?: boolean;
  gameOrders?: GameOrdersGameId;
  ordersRoundId?: string;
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
  gameOrders,
  ordersRoundId,
  expandStageWithOrders = false,
  compactOrders = false,
  betViaModal = true,
  betModalTitle,
  hideBetPanel = false,
  scrollableLayout = false,
  hugStageContent = false,
  children,
}: InstantGameShellProps) {
  const hasOrders = Boolean(gameOrders);
  const [isBetModalOpen, setIsBetModalOpen] = useState(false);

  function openBetModal(): void {
    if (!isPlaying) {
      setIsBetModalOpen(true);
    }
  }

  function closeBetModal(): void {
    if (!isPlaying) {
      setIsBetModalOpen(false);
    }
  }

  function handlePlayClick(): void {
    if (betViaModal) {
      openBetModal();
      return;
    }
    onPlay();
  }

  function handleBetConfirm(): void {
    setIsBetModalOpen(false);
    onPlay();
  }

  return (
    <div
      className={clsx(
        scrollableLayout
          ? "flex min-w-0 flex-col"
          : "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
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
          "flex flex-col",
          scrollableLayout ? "gap-3" : "min-h-0 flex-1",
          !scrollableLayout && (expandStageWithOrders ? "overflow-hidden" : "overflow-y-auto overscroll-contain"),
          !scrollableLayout && (tightLayout ? "gap-[clamp(0.2rem,0.7dvh,0.45rem)]" : "gap-[clamp(0.375rem,1.2dvh,0.75rem)]"),
        )}
      >
        <div
          className={clsx(
            scrollableLayout && "shrink-0",
            !scrollableLayout && "min-h-0",
            fillStage && expandStageWithOrders && "flex min-h-[min(46dvh,100%)] flex-1 flex-col overflow-hidden",
            fillStage && !expandStageWithOrders && !scrollableLayout && "flex flex-1 flex-col overflow-hidden",
            !fillStage && !scrollableLayout && hasOrders && "max-h-[min(280px,38dvh)] shrink-0",
            !fillStage && !scrollableLayout && !hasOrders && "flex-1 overflow-y-auto",
            !fillStage && stageOverflow === "visible" && "overflow-visible",
          )}
        >
          <div
            className={clsx(
              "min-w-0 rounded-2xl border border-slate-900/10 bg-slate-950 text-white shadow-[0_8px_32px_rgba(15,23,42,0.12)] dark:border-white/10",
              scrollableLayout
                ? clsx(
                    "flex flex-col p-2.5 sm:p-3",
                    hugStageContent ? "min-h-0 overflow-visible" : "min-h-[clamp(22rem,58dvh,32rem)] overflow-hidden",
                  )
                : fillStage
                  ? clsx(
                      "flex h-full min-h-0 flex-col overflow-hidden",
                      tightLayout ? "p-1.5" : "p-[clamp(0.375rem,1.2dvh,0.75rem)]",
                    )
                  : clsx(
                      "overflow-hidden p-2 sm:p-3",
                      hasOrders ? "min-h-[clamp(140px,24dvh,200px)]" : "min-h-[220px]",
                    ),
              stageClassName,
              accentClass,
            )}
          >
            {children}
          </div>
        </div>

        {hideBetPanel ? null : (
        <div
          className={clsx(
            "glass-card shrink-0 rounded-2xl",
            compactBetPanel
              ? "space-y-1 p-[clamp(0.4rem,1.2dvh,0.65rem)]"
              : "space-y-[clamp(0.5rem,1.5dvh,0.75rem)] p-[clamp(0.625rem,1.8dvh,1rem)]",
          )}
        >
          {betViaModal ? (
            <button
              type="button"
              disabled={isPlaying}
              onClick={openBetModal}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.08]"
            >
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Bet amount
                </p>
                <p className="text-lg font-black tabular-nums text-slate-950 dark:text-white">{formatCurrency(amount)}</p>
              </div>
              <ChevronRight size={18} className="text-slate-400" />
            </button>
          ) : (
            <AmountSelector value={amount} disabled={isPlaying} compact={compactBetPanel} onChange={onAmountChange} />
          )}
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
                onClick={handlePlayClick}
              >
                {playLabel}
              </Button>
            </div>
          )}
        </div>
        )}

        <InstantBetModal
          isOpen={betViaModal && isBetModalOpen}
          title={betModalTitle ?? `Bet on ${title}`}
          confirmLabel={playLabel}
          amount={amount}
          balance={balance}
          isLoading={isPlaying}
          onClose={closeBetModal}
          onAmountChange={onAmountChange}
          onConfirm={handleBetConfirm}
        />

        {gameOrders ? (
          <div className="glass-card shrink-0 overflow-hidden rounded-2xl">
            <GameOrdersSection
              game={gameOrders}
              roundId={ordersRoundId}
              compact={compactOrders}
              // Scrollable pages: let orders grow; page scroll handles overflow
              scrollable={!scrollableLayout}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
