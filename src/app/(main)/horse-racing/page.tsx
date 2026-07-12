"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { HorseRacingStage } from "@/src/components/instant/HorseRacingStage";
import { InstantGameShell } from "@/src/components/instant/InstantGameShell";
import { useRequireAuth } from "@/src/hooks/useAuth";
import { useInstantGame } from "@/src/hooks/useInstantGame";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

export default function HorseRacingPage() {
  useRequireAuth();
  const {
    amount,
    setAmount,
    balance,
    isLoading,
    isAnimating,
    isPlaying,
    lastResult,
    roundKey,
    resetRound,
    play,
  } = useInstantGame("horse-racing");
  const [horse, setHorse] = useState(0);

  async function handlePlay() {
    try {
      await play({ horse });
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  }

  return (
    <AppShell>
      <InstantGameShell
        title="Horse Racing"
        subtitle="Turf classic · back a winner · up to 12×"
        accentClass="bg-gradient-to-b from-[#14532d] via-[#1a1208] to-[#020617]"
        balance={balance}
        amount={amount}
        onAmountChange={setAmount}
        isPlaying={isPlaying}
        canPlay={amount <= balance}
        playLabel={lastResult && !isPlaying ? "Race again" : "Start race"}
        betModalTitle="Horse Racing bet"
        hasResult={Boolean(lastResult && !isPlaying)}
        onNewRound={resetRound}
        onPlay={() => void handlePlay()}
        scrollableLayout
        hugStageContent
        gameOrders="horse-racing"
      >
        <HorseRacingStage
          key={roundKey}
          horse={horse}
          isLoading={isLoading}
          isAnimating={isAnimating}
          result={lastResult}
          disabled={isPlaying}
          onHorseChange={(nextHorse) => {
            if (lastResult && !isPlaying) resetRound();
            setHorse(nextHorse);
          }}
        />
      </InstantGameShell>
    </AppShell>
  );
}
