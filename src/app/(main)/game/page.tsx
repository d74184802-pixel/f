"use client";

import { useEffect, useMemo, useRef } from "react";
import toast from "react-hot-toast";
import { Activity, Radio, ReceiptText } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { BetModal } from "@/src/components/game/BetModal";
import { ColorButton } from "@/src/components/game/ColorButton";
import { NumberGrid } from "@/src/components/game/NumberGrid";
import { ResultPopup } from "@/src/components/game/ResultPopup";
import { Timer } from "@/src/components/game/Timer";
import { useSocket } from "@/src/hooks/useSocket";
import { useTimer } from "@/src/hooks/useTimer";
import { useRoundSync } from "@/src/hooks/useRoundSync";
import { useGameStore } from "@/src/store/useGameStore";
import {
  COLOR_META,
  LOCK_BEFORE_END_SECONDS,
  ROUND_DURATION_SECONDS,
} from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { getDisplayColorForNumber } from "@/src/utils/payout";
import { formatRoundLabel } from "@/src/utils/round";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type { ColorChoice } from "@/src/types/game.types";

const colors: ColorChoice[] = ["red", "green", "violet"];

export default function GamePage() {
  useRoundSync();
  const { isConnected, isMocked } = useSocket();

  const currentRound = useGameStore((state) => state.currentRound);
  const activeBetType = useGameStore((state) => state.activeBetType);
  const selectedColor = useGameStore((state) => state.selectedColor);
  const selectedNumber = useGameStore((state) => state.selectedNumber);
  const betAmount = useGameStore((state) => state.betAmount);

  const setBetAmount = useGameStore((state) => state.setBetAmount);
  const openColorBet = useGameStore((state) => state.openColorBet);
  const openNumberBet = useGameStore((state) => state.openNumberBet);
  const closeBetModal = useGameStore((state) => state.closeBetModal);
  const confirmBet = useGameStore((state) => state.confirmBet);
  const hydrateRound = useGameStore((state) => state.hydrateRound);
  const hydrateResults = useGameStore((state) => state.hydrateResults);
  const settleRound = useGameStore((state) => state.settleRound);
  const startNextRound = useGameStore((state) => state.startNextRound);
  const clearOutcome = useGameStore((state) => state.clearOutcome);

  const bets = useGameStore((state) => state.bets);
  const results = useGameStore((state) => state.results);
  const isPlacingBet = useGameStore((state) => state.isPlacingBet);
  const lastOutcome = useGameStore((state) => state.lastOutcome);
  const currentResult = useGameStore((state) => state.currentResult);

  const settledRoundRef = useRef<string | null>(null);

  const { secondsLeft, progress, isComplete } = useTimer(
    currentRound?.endsAt,
    ROUND_DURATION_SECONDS,
  );

  const isLocked = secondsLeft <= LOCK_BEFORE_END_SECONDS;

  const latestResult = results[0] ?? null;

  const isBetModalOpen = activeBetType !== null;

  const latestDisplayColor = latestResult
    ? getDisplayColorForNumber(latestResult.number)
    : null;

  useEffect(() => {
    if (!currentRound) {
      void hydrateRound().catch(() => undefined);
    }
  }, [currentRound, hydrateRound]);

  useEffect(() => {
    void hydrateResults(5).catch(() => undefined);
  }, [hydrateResults]);

  useEffect(() => {
    if (
      !currentRound ||
      !isComplete ||
      settledRoundRef.current === currentRound.id
    ) {
      return;
    }

    settledRoundRef.current = currentRound.id;

    void settleRound().catch(() => undefined);
  }, [currentRound, isComplete, settleRound]);

  useEffect(() => {
    if (!currentResult || !lastOutcome) {
      return;
    }

    const timer = window.setTimeout(() => {
      void startNextRound().catch(() => undefined);
      settledRoundRef.current = null;
    }, 2600);

    return () => {
      window.clearTimeout(timer);
    };
  }, [currentResult, lastOutcome, startNextRound]);

  const roundBets = useMemo(
    () => bets.filter((bet) => bet.roundId === currentRound?.id),
    [bets, currentRound],
  );

  const totalRoundStake = roundBets.reduce(
    (sum, bet) => sum + bet.amount,
    0,
  );

  async function handleConfirmBet(amount: number): Promise<void> {
    try {
      await confirmBet(amount);
      toast.success("Bet placed");
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  }

  return (
    <AppShell>
      <div className="space-y-3">
        {/* HEADER */}
        <section className="glass-card rounded-xl p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-emerald-300">
                <Radio size={12} className="soft-pulse" />
                {isMocked
                  ? "Mock live mode"
                  : isConnected
                    ? "Socket connected"
                    : "Connecting"}
              </p>

              <h1 className="text-xl font-black">
                Color Trading
              </h1>

              <p className="mt-1 text-[11px] text-slate-400">
                Round{" "}
                <span className="font-semibold text-white">
                  {formatRoundLabel(currentRound)}
                </span>
              </p>
            </div>

            <Timer
              secondsLeft={secondsLeft}
              progress={progress}
              lockedSeconds={LOCK_BEFORE_END_SECONDS}
            />
          </div>
        </section>

        {/* COLORS */}
        <section className="flex gap-1.5">
          {colors.map((color) => (
            <ColorButton
              key={color}
              color={color}
              isSelected={selectedColor === color}
              disabled={isLocked || isBetModalOpen || isPlacingBet}
              onSelect={openColorBet}
            />
          ))}
        </section>

        {/* NUMBERS */}
        <NumberGrid
          selectedNumber={selectedNumber}
          disabled={isLocked || isBetModalOpen || isPlacingBet}
          onSelect={openNumberBet}
        />

        {/* LIVE RESULT + BETS */}
        <section className="flex flex-col gap-2">
          {/* LIVE RESULT */}
          <div className="glass-card rounded-xl p-3">
            <div className="mb-2 flex items-center gap-1">
              <Activity
                className="text-emerald-300"
                size={16}
              />
              <h2 className="text-sm font-bold">
                Live Result
              </h2>
            </div>

            {latestResult ? (
              <div className="flex items-center gap-3">
                <div
                  className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br ${COLOR_META[latestDisplayColor ?? latestResult.color].className}`}
                >
                  <span className="text-lg font-black">
                    {latestResult.number}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold">
                    {formatRoundLabel({ roundId: latestResult.roundId })}
                  </p>

                  <p className="text-[10px] text-slate-400">
                    <span className="font-semibold">
                      {
                        COLOR_META[
                          latestDisplayColor ??
                            latestResult.color
                        ].label
                      }
                    </span>{" "}
                    ·{" "}
                    {new Date(
                      latestResult.settledAt,
                    ).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                First result appears after this round settles.
              </p>
            )}
          </div>

          {/* CURRENT BETS */}
          <div className="glass-card rounded-xl p-3">
            <div className="mb-2 flex items-center gap-1">
              <ReceiptText
                className="text-violet-300"
                size={16}
              />
              <h2 className="text-sm font-bold">
                Current Bets
              </h2>
            </div>

            <div className="flex gap-2">
              <div className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] p-2">
                <p className="text-[10px] text-slate-400">
                  Stake
                </p>

                <p className="mt-1 text-lg font-black">
                  {formatCurrency(totalRoundStake)}
                </p>
              </div>

              <div className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] p-2">
                <p className="text-[10px] text-slate-400">
                  Bets
                </p>

                <p className="mt-1 text-lg font-black">
                  {roundBets.length}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* RESULTS */}
        <div className="glass-card rounded-xl p-3">
          <h2 className="mb-2 text-sm font-bold">
            Round Results
          </h2>

          <div className="flex flex-col gap-2">
            {results.length === 0 ? (
              <p className="text-xs text-slate-400">
                Results start streaming after completed rounds.
              </p>
            ) : null}

            {results.map((result) => {
              const displayColor = getDisplayColorForNumber(
                result.number,
              );

              return (
                <div
                  key={result.roundId}
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-2"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold">
                      {formatRoundLabel({ roundId: result.roundId })}
                    </p>

                    <span
                      className={`rounded-full bg-gradient-to-r px-3 py-1 text-sm font-black ${COLOR_META[displayColor].className}`}
                    >
                      {result.number}
                    </span>
                  </div>

                  <p className="mt-1 text-[10px] text-slate-400">
                    <span className="font-semibold">
                      {COLOR_META[displayColor].label}
                    </span>{" "}
                    ·{" "}
                    {new Date(
                      result.settledAt,
                    ).toLocaleString()}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <BetModal
        isOpen={isBetModalOpen}
        betType={activeBetType}
        selectedColor={selectedColor}
        selectedNumber={selectedNumber}
        defaultAmount={betAmount}
        isLocked={isLocked}
        isLoading={isPlacingBet}
        onAmountChange={setBetAmount}
        onClose={closeBetModal}
        onConfirm={handleConfirmBet}
      />

      <ResultPopup
        result={currentResult && lastOutcome ? currentResult : null}
        outcome={lastOutcome}
        onDone={() => {
          clearOutcome();
          void startNextRound().catch(() => undefined);
          settledRoundRef.current = null;
        }}
      />
    </AppShell>
  );
}
