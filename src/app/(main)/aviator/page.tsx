"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import clsx from "clsx";
import { ArrowLeft, Radio, Wallet } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { AviatorBetPanel } from "@/src/components/aviator/AviatorBetPanel";
import { AviatorFlightGraph } from "@/src/components/aviator/AviatorFlightGraph";
import { AviatorHistoryStrip } from "@/src/components/aviator/AviatorHistoryStrip";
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
  const router = useRouter();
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
      toast.success(`Bet placed · Panel ${slot}`);
    } catch (err) {
      toast.error(getSafeApiErrorMessage(err));
    }
  }

  async function handleCashOut(slot: AviatorBetSlot): Promise<void> {
    try {
      await cashOut(slot);
      toast.success(`Cashed out · Panel ${slot}`);
    } catch (err) {
      toast.error(getSafeApiErrorMessage(err));
    }
  }

  const slot: AviatorBetSlot = 1;
  const statusLabel = isMocked ? "Demo" : isConnected ? "Live" : "…";

  return (
    <AppShell>
      <div className="flex h-full min-h-0 flex-1 flex-col bg-[#0b0b0d]">
        {/* Header */}
        <header className="relative shrink-0 overflow-hidden border-b border-white/[0.06] bg-[#0f0f12] px-3 py-2.5">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(16,185,129,0.08),transparent_45%,rgba(239,68,68,0.06))]"
          />
          <div className="relative flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Link
                href={routes.home}
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.05] text-white/70 transition hover:border-white/15 hover:text-white"
                aria-label="Back"
              >
                <ArrowLeft size={18} />
              </Link>
              <div>
                <h1 className="text-base font-black tracking-tight text-white">Aviator</h1>
                <p className="flex items-center gap-1.5 text-[10px] font-semibold">
                  <span
                    className={clsx(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5",
                      isMocked
                        ? "bg-violet-500/15 text-violet-300"
                        : isConnected
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-white/10 text-white/45",
                    )}
                  >
                    <Radio size={9} className={isConnected || isMocked ? "soft-pulse" : ""} />
                    {statusLabel}
                  </span>
                  {phase === "betting" && secondsLeft > 0 ? (
                    <span className="text-white/35">· starts in {secondsLeft}s</span>
                  ) : null}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/15 bg-emerald-500/[0.08] px-3 py-2">
              <Wallet size={14} className="text-emerald-400" />
              <span className="text-sm font-bold tabular-nums text-white">{formatCurrency(balance)}</span>
            </div>
          </div>
        </header>

        {/* Alerts */}
        {(error || isPaused || isMocked) && (
          <div className="space-y-1 px-2 pt-2">
            {error ? (
              <p className="rounded-lg bg-red-500/15 px-2.5 py-1.5 text-center text-xs text-red-200">{error}</p>
            ) : null}
            {isPaused ? (
              <p className="rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-center text-xs text-amber-100">
                Paused for maintenance
              </p>
            ) : null}
            {isMocked ? (
              <p className="rounded-lg bg-violet-500/15 px-2.5 py-1.5 text-center text-[10px] text-violet-200">
                Demo mode — live Aviator is not connected to this server. History and real bets are unavailable until the backend is enabled.
              </p>
            ) : null}
          </div>
        )}

        {/* Game stage */}
        <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <AviatorHistoryStrip
            items={recentCrashes}
            onOpenHistory={() => router.push(`${routes.history}?tab=aviator`)}
          />
          <AviatorFlightGraph
            multiplier={displayMultiplier}
            phase={phase}
            bettingSecondsLeft={secondsLeft}
            className="min-h-[160px] flex-1"
          />
          {isHydrating ? (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
              <span className="h-8 w-8 animate-spin rounded-full border-2 border-red-500 border-t-transparent" />
            </div>
          ) : null}
        </section>

        <div className="shrink-0 border-t border-white/[0.06] bg-[#0c0c0f] p-2.5 pb-[max(0.35rem,env(safe-area-inset-bottom))]">
          <AviatorBetPanel
            slot={slot}
            phase={phase}
            amount={slotDrafts[slot].amount}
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
      </div>
    </AppShell>
  );
}
