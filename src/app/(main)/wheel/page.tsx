"use client";

import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { InstantGameShell } from "@/src/components/instant/InstantGameShell";
import { WheelStage } from "@/src/components/instant/WheelStage";
import { useRequireAuth } from "@/src/hooks/useAuth";
import { useInstantGame } from "@/src/hooks/useInstantGame";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

export default function WheelPage() {
  useRequireAuth();
  const { amount, setAmount, balance, isPlaying, lastResult, roundKey, resetRound, play } = useInstantGame("wheel");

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
        title="Lucky Wheel"
        subtitle="Spin for surprise multipliers"
        accentClass="bg-gradient-to-br from-orange-900 to-slate-950"
        balance={balance}
        amount={amount}
        onAmountChange={setAmount}
        isPlaying={isPlaying}
        canPlay={amount <= balance}
        playLabel={lastResult && !isPlaying ? "Spin again" : "Spin wheel"}
        hasResult={Boolean(lastResult && !isPlaying)}
        onNewRound={resetRound}
        onPlay={() => void handlePlay()}
        gameOrders="wheel"
      >
        <WheelStage key={roundKey} isPlaying={isPlaying} result={lastResult} />
      </InstantGameShell>
    </AppShell>
  );
}
