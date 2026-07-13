"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import clsx from "clsx";
import { ArrowLeft, Wallet } from "lucide-react";
import { AviatorPlaneSvg } from "@/src/components/aviator/AviatorPlaneSvg";
import { AppShell } from "@/src/components/layout/AppShell";
import { AviatorBetPanel } from "@/src/components/aviator/AviatorBetPanel";
import { AviatorFlightGraph } from "@/src/components/aviator/AviatorFlightGraph";
import { AviatorHistoryStrip } from "@/src/components/aviator/AviatorHistoryStrip";
import { AviatorLiveTicker } from "@/src/components/aviator/AviatorLiveTicker";
import { GameOrdersSection } from "@/src/components/game/orders/GameOrdersSection";
import { useAviatorLifecycle } from "@/src/hooks/useAviatorLifecycle";
import { useSocket } from "@/src/hooks/useSocket";
import { routes } from "@/src/config/routes";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useAviatorStore } from "@/src/store/useAviatorStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { AviatorBetSlot } from "@/src/types/aviator.types";

function bettingSecondsLeft(bettingEndsAt: string | undefined): number {
  if (!bettingEndsAt) return 0;
  return Math.max(0, Math.ceil((new Date(bettingEndsAt).getTime() - Date.now()) / 1000));
}

export default function AviatorPage() {
  useAviatorLifecycle();
  const { isConnected } = useSocket();
  const balance = useAuthStore((state) => state.user?.balance ?? 0);

  const round = useAviatorStore((state) => state.round);
  const displayMultiplier = useAviatorStore((state) => state.displayMultiplier);
  const recentCrashes = useAviatorStore((state) => state.recentCrashes);
  const isMocked = useAviatorStore((state) => state.isMocked);
  const isPaused = useAviatorStore((state) => state.isPaused);
  const isHydrating = useAviatorStore((state) => state.isHydrating);
  const isPlacingBet = useAviatorStore((state) => state.isPlacingBet);
  const isCashingOut = useAviatorStore((state) => state.isCashingOut);
  const slotDrafts = useAviatorStore((state) => state.slotDrafts);
  const error = useAviatorStore((state) => state.error);
  const getBetForSlot = useAviatorStore((state) => state.getBetForSlot);
  const placeBet = useAviatorStore((state) => state.placeBet);
  const cashOut = useAviatorStore((state) => state.cashOut);
  const setSlotAmount = useAviatorStore((state) => state.setSlotAmount);
  const setSlotAutoCashOut = useAviatorStore((state) => state.setSlotAutoCashOut);
  const setSlotAutoEnabled = useAviatorStore((state) => state.setSlotAutoEnabled);

  const phase = round?.phase ?? "betting";
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    setSecondsLeft(bettingSecondsLeft(round?.bettingEndsAt));
    if (phase !== "betting") return;
    const id = window.setInterval(() => {
      setSecondsLeft(bettingSecondsLeft(round?.bettingEndsAt));
    }, 500);
    return () => window.clearInterval(id);
  }, [round?.bettingEndsAt, phase]);

  async function handlePlace(slot: AviatorBetSlot): Promise<void> {
    try {
      await placeBet(slot);
      toast.success(`Bet placed`);
    } catch (err) {
      toast.error(getSafeApiErrorMessage(err));
    }
  }

  async function handleCashOut(slot: AviatorBetSlot): Promise<void> {
    try {
      await cashOut(slot);
      toast.success(`Cashed out`);
    } catch (err) {
      toast.error(getSafeApiErrorMessage(err));
    }
  }

  const statusLabel = isMocked ? "Demo" : isConnected ? "Live" : "…";
  const slot: AviatorBetSlot = 1;

  return (
    <AppShell>
      <div className="flex flex-col bg-[#0b0b0f]">
        <header className="sticky top-0 z-20 flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.06] bg-[#101018]/95 px-2.5 py-2 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href={routes.home}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white/60 transition hover:bg-white/[0.06] hover:text-white"
              aria-label="Back"
            >
              <ArrowLeft size={18} />
            </Link>
            <AviatorPlaneSvg size={32} spinning={phase === "flying"} />
            <div className="min-w-0">
              <h1 className="truncate text-sm font-black uppercase tracking-wide text-white">Aviator</h1>
              <p className="flex items-center gap-1 text-[9px] font-semibold">
                <span
                  className={clsx(
                    "inline-flex items-center gap-1 rounded-full px-1.5 py-px",
                    isMocked
                      ? "text-violet-300"
                      : isConnected
                        ? "text-emerald-400"
                        : "text-white/40",
                  )}
                >
                  <span
                    className={clsx(
                      "size-1 rounded-full",
                      isMocked
                        ? "bg-violet-400"
                        : isConnected
                          ? "bg-emerald-400 soft-pulse"
                          : "bg-white/35",
                    )}
                  />
                  {statusLabel}
                </span>
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#1b1c24] px-2.5 py-1.5">
            <Wallet size={13} className="text-emerald-400" />
            <span className="text-sm font-bold tabular-nums text-white">{formatCurrency(balance)}</span>
          </div>
        </header>

        {(error || isPaused || isMocked) && (
          <div className="space-y-1 px-2 pt-1.5">
            {error ? (
              <p className="rounded-lg bg-red-500/15 px-2 py-1 text-center text-[11px] text-red-200">{error}</p>
            ) : null}
            {isPaused ? (
              <p className="rounded-lg bg-amber-500/15 px-2 py-1 text-center text-[11px] text-amber-100">
                Paused for maintenance
              </p>
            ) : null}
            {isMocked ? (
              <p className="rounded-lg bg-violet-500/15 px-2 py-1 text-center text-[10px] text-violet-200">
                Demo mode — connect backend for live rounds and bets.
              </p>
            ) : null}
          </div>
        )}

        <AviatorHistoryStrip items={recentCrashes} />
        <AviatorLiveTicker />

        <section className="relative shrink-0">
          <AviatorFlightGraph
            multiplier={displayMultiplier}
            phase={phase}
            bettingSecondsLeft={secondsLeft}
            className="h-[clamp(10.5rem,28dvh,12.5rem)] w-full"
          />
          {isHydrating ? (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
              <span className="h-8 w-8 animate-spin rounded-full border-2 border-red-500 border-t-transparent" />
            </div>
          ) : null}
        </section>

        <div className="shrink-0 border-t border-white/[0.06] bg-[#101018] p-2.5">
          <AviatorBetPanel
            slot={slot}
            phase={phase}
            amount={slotDrafts[slot].amount}
            balance={balance}
            autoCashOut={slotDrafts[slot].autoCashOut}
            autoEnabled={slotDrafts[slot].autoEnabled}
            activeBet={getBetForSlot(slot)}
            displayMultiplier={displayMultiplier}
            disabled={isHydrating || isPaused}
            isPlacing={isPlacingBet[slot]}
            isCashingOut={isCashingOut[slot]}
            onAmountChange={(value) => setSlotAmount(slot, value)}
            onAutoChange={(value) => setSlotAutoCashOut(slot, value)}
            onAutoEnabledChange={(enabled) => setSlotAutoEnabled(slot, enabled)}
            onPlace={() => void handlePlace(slot)}
            onCashOut={() => void handleCashOut(slot)}
          />
        </div>

        <GameOrdersSection
          game="aviator"
          roundId={round?.id}
          variant="dark"
          compact
          scrollable={false}
          className="pb-1"
        />
      </div>
    </AppShell>
  );
}
