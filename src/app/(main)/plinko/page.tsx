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
      <div className="-mx-1 shrink-0 sm:mx-0">
        <InstantGameShell
        title="Plinko"
        subtitle=""
        accentClass="bg-gradient-to-br from-[#0a2f2c] via-teal-900 to-slate-950"
        stageClassName="h-[clamp(16rem,46dvh,24rem)] !border-teal-400/10 !p-0.5 !shadow-none"
        scrollableLayout
        hugStageContent
        compactOrders
        betViaModal
        betModalTitle="Plinko bet"
        compactBetPanel
        tightLayout
        balance={balance}
        amount={amount}
        onAmountChange={setAmount}
        isPlaying={isPlaying}
        canPlay={amount <= balance}
        playLabel={lastResult && !isPlaying ? "Drop again" : "Drop ball"}
        hasResult={Boolean(lastResult && !isPlaying)}
        onNewRound={resetRound}
        onPlay={() => void handlePlay()}
        gameOrders="plinko"
      >
        <PlinkoStage key={roundKey} isPlaying={isPlaying} result={lastResult} />
      </InstantGameShell>
      </div>
    </AppShell>
  );
}
