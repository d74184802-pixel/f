"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { InstantGameShell } from "@/src/components/instant/InstantGameShell";
import { TeenPattiStage, type TeenPattiSide } from "@/src/components/instant/TeenPattiStage";
import { useRequireAuth } from "@/src/hooks/useAuth";
import { useInstantGame } from "@/src/hooks/useInstantGame";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

export default function TeenPattiPage() {
  useRequireAuth();
  const { amount, setAmount, balance, isPlaying, lastResult, roundKey, resetRound, play } =
    useInstantGame("teen-patti");
  const [bet, setBet] = useState<TeenPattiSide>("player");

  async function handlePlay() {
    try {
      await play({ bet });
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  }

  return (
    <AppShell>
      <InstantGameShell
        title="Teen Patti"
        subtitle="Back the stronger 3-card hand · 1.96×"
        accentClass="bg-gradient-to-br from-amber-900 to-slate-950"
        balance={balance}
        amount={amount}
        onAmountChange={setAmount}
        isPlaying={isPlaying}
        canPlay={amount <= balance}
        playLabel={lastResult && !isPlaying ? "Deal again" : "Deal"}
        hasResult={Boolean(lastResult && !isPlaying)}
        onNewRound={resetRound}
        onPlay={() => void handlePlay()}
        gameOrders="teen-patti"
      >
        <TeenPattiStage
          key={roundKey}
          bet={bet}
          isPlaying={isPlaying}
          result={lastResult}
          disabled={isPlaying}
          onBetChange={(nextBet) => {
            if (lastResult && !isPlaying) resetRound();
            setBet(nextBet);
          }}
        />
      </InstantGameShell>
    </AppShell>
  );
}
