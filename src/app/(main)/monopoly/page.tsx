"use client";

import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { InstantGameShell } from "@/src/components/instant/InstantGameShell";
import { MonopolyStage } from "@/src/components/instant/MonopolyStage";
import { useRequireAuth } from "@/src/hooks/useAuth";
import { useInstantGame } from "@/src/hooks/useInstantGame";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

export default function MonopolyPage() {
  useRequireAuth();
  const { amount, setAmount, balance, isPlaying, lastResult, roundKey, resetRound, play, notifyAnimationComplete } =
    useInstantGame("monopoly");

  async function handlePlay() {
    try {
      await play({});
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  }

  return (
    <AppShell>
      <InstantGameShell
        title="Monopoly"
        subtitle="Spin the board · land a tile · up to 10×"
        accentClass="bg-gradient-to-b from-[#4c1d95] via-[#1e1b4b] to-[#020617]"
        balance={balance}
        amount={amount}
        onAmountChange={setAmount}
        isPlaying={isPlaying}
        canPlay={amount <= balance}
        playLabel={lastResult && !isPlaying ? "Spin again" : "Spin board"}
        betModalTitle="Monopoly bet"
        hasResult={Boolean(lastResult && !isPlaying)}
        onNewRound={resetRound}
        onPlay={() => void handlePlay()}
        scrollableLayout
        hugStageContent
        gameOrders="monopoly"
      >
        <MonopolyStage
          key={roundKey}
          isPlaying={isPlaying}
          result={lastResult}
          onSpinComplete={notifyAnimationComplete}
        />
      </InstantGameShell>
    </AppShell>
  );
}
