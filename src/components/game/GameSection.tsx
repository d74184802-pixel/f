"use client";

import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { Radio } from "lucide-react";
import { BetModal } from "@/src/components/game/BetModal";
import { ColorButton } from "@/src/components/game/ColorButton";
import { GameOrdersSection } from "@/src/components/game/orders/GameOrdersSection";
import { NumberGrid } from "@/src/components/game/NumberGrid";
import { ParityRecordStrip } from "@/src/components/game/ParityRecordStrip";
import { PeriodHeader } from "@/src/components/game/PeriodHeader";
import { ResultPopup } from "@/src/components/game/ResultPopup";
import { useSocket } from "@/src/hooks/useSocket";
import { useRoundSync } from "@/src/hooks/useRoundSync";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useGameStore } from "@/src/store/useGameStore";
import { LOCK_BEFORE_END_SECONDS } from "@/src/utils/constants";
import { getRoundId } from "@/src/utils/round";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type { ColorChoice } from "@/src/types/game.types";

const colors: ColorChoice[] = ["green", "violet", "red"];

export function GameSection() {
  useRoundSync();
  const { isConnected, isMocked } = useSocket();

  const currentRound = useGameStore((state) => state.currentRound);
  const activeBetType = useGameStore((state) => state.activeBetType);
  const selectedColor = useGameStore((state) => state.selectedColor);
  const selectedNumber = useGameStore((state) => state.selectedNumber);
  const betAmount = useGameStore((state) => state.betAmount);
  const balance = useAuthStore((state) => state.user?.balance ?? 0);

  const setBetAmount = useGameStore((state) => state.setBetAmount);
  const openColorBet = useGameStore((state) => state.openColorBet);
  const openNumberBet = useGameStore((state) => state.openNumberBet);
  const closeBetModal = useGameStore((state) => state.closeBetModal);
  const confirmBet = useGameStore((state) => state.confirmBet);
  const hydrateRound = useGameStore((state) => state.hydrateRound);
  const hydrateResults = useGameStore((state) => state.hydrateResults);
  const startNextRound = useGameStore((state) => state.startNextRound);
  const clearOutcome = useGameStore((state) => state.clearOutcome);

  const results = useGameStore((state) => state.results);
  const serverTimer = useGameStore((state) => state.timer);
  const isPlacingBet = useGameStore((state) => state.isPlacingBet);
  const lastOutcome = useGameStore((state) => state.lastOutcome);
  const currentResult = useGameStore((state) => state.currentResult);

  const settledRoundRef = useRef<string | null>(null);

  const secondsLeft = Math.max(0, serverTimer);
  const isLocked = secondsLeft <= LOCK_BEFORE_END_SECONDS;
  const isBetModalOpen = activeBetType !== null;
  const roundId = getRoundId(currentRound);

  useEffect(() => {
    void hydrateRound().catch(() => undefined);
  }, [hydrateRound]);

  useEffect(() => {
    void hydrateResults(12).catch(() => undefined);
  }, [hydrateResults]);

  useEffect(() => {
    if (!isConnected || isMocked) {
      return;
    }

    const interval = window.setInterval(() => {
      void hydrateRound().catch(() => undefined);
    }, 45_000);

    return () => {
      window.clearInterval(interval);
    };
  }, [hydrateRound, isConnected, isMocked]);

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

  async function handleConfirmBet(amount: number): Promise<void> {
    try {
      await confirmBet(amount);
      toast.success("Bet placed");
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  }

  return (
    <div className="w-full max-w-full min-w-0 space-y-3">
      {/* <p className="flex items-center gap-1 px-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
        <Radio size={12} className={isConnected || isMocked ? "soft-pulse" : ""} />
        {isMocked ? "Mock live mode" : isConnected ? "Live Mode" : "Connecting"}
      </p> */}

      <div className="glass-card w-full max-w-full min-w-0 rounded-xl">
        <PeriodHeader currentRound={currentRound} secondsLeft={secondsLeft} isLocked={isLocked} />

        <section className="flex w-full min-w-0 gap-1.5 px-3 py-3">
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

        <NumberGrid
          selectedNumber={selectedNumber}
          disabled={isLocked || isBetModalOpen || isPlacingBet}
          onSelect={openNumberBet}
        />

        <ParityRecordStrip results={results} currentRound={currentRound} />

        <GameOrdersSection game="color" roundId={roundId} />
      </div>

      <BetModal
        isOpen={isBetModalOpen}
        betType={activeBetType}
        selectedColor={selectedColor}
        selectedNumber={selectedNumber}
        defaultAmount={betAmount}
        balance={balance}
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
    </div>
  );
}
