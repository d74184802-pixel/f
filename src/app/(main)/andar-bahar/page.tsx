"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { AndarBaharStage, type AndarBaharSide } from "@/src/components/instant/AndarBaharStage";
import { InstantGameShell } from "@/src/components/instant/InstantGameShell";
import { useRequireAuth } from "@/src/hooks/useAuth";
import { useInstantGame } from "@/src/hooks/useInstantGame";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

export default function AndarBaharPage() {
  useRequireAuth();
  const { amount, setAmount, balance, isPlaying, lastResult, roundKey, resetRound, play } =
    useInstantGame("andar-bahar");
  const [side, setSide] = useState<AndarBaharSide>("andar");

  async function handlePlay() {
    try {
      await play({ side });
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  }

  return (
    <AppShell>
      <InstantGameShell
        title="Andar Bahar"
        subtitle="Classic Indian cards · pick a side · 1.96×"
        accentClass="bg-gradient-to-b from-[#064e3b] via-[#022c22] to-[#020617]"
        balance={balance}
        amount={amount}
        onAmountChange={setAmount}
        isPlaying={isPlaying}
        canPlay={amount <= balance}
        playLabel={lastResult && !isPlaying ? "Deal again" : "Deal cards"}
        betModalTitle="Andar Bahar bet"
        hasResult={Boolean(lastResult && !isPlaying)}
        onNewRound={resetRound}
        onPlay={() => void handlePlay()}
        scrollableLayout
        hugStageContent
        gameOrders="andar-bahar"
      >
        <AndarBaharStage
          key={roundKey}
          side={side}
          isPlaying={isPlaying}
          result={lastResult}
          disabled={isPlaying}
          onSideChange={(nextSide) => {
            if (lastResult && !isPlaying) resetRound();
            setSide(nextSide);
          }}
        />
      </InstantGameShell>
    </AppShell>
  );
}
