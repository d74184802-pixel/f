"use client";

import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { InstantGameShell } from "@/src/components/instant/InstantGameShell";
import { PlinkoStage } from "@/src/components/instant/PlinkoStage";
import { useRequireAuth } from "@/src/hooks/useAuth";
import { useInstantGame } from "@/src/hooks/useInstantGame";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { warmupPlinkoAudio } from "@/src/lib/sounds/plinkoSounds";

export default function PlinkoPage() {
  useRequireAuth();
  const { amount, setAmount, balance, isPlaying, lastResult, roundKey, resetRound, play } = useInstantGame("plinko");

  async function handlePlay() {
    warmupPlinkoAudio();
    try {
      await play({});
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  }

  return (
    <AppShell>
      <InstantGameShell
        title="Plinko"
        subtitle="Drop the ball for a chance to win up to 5×"
        accentClass="bg-gradient-to-br from-teal-900 to-slate-950"
        fillStage
        compactBetPanel
        balance={balance}
        amount={amount}
        onAmountChange={setAmount}
        isPlaying={isPlaying}
        canPlay={amount <= balance}
        playLabel={lastResult && !isPlaying ? "Drop again" : "Drop ball"}
        hasResult={Boolean(lastResult && !isPlaying)}
        onNewRound={resetRound}
        onPlay={() => void handlePlay()}
      >
        <PlinkoStage key={roundKey} isPlaying={isPlaying} result={lastResult} />
      </InstantGameShell>
    </AppShell>
  );
}
