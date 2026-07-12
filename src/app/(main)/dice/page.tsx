"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { DiceStage } from "@/src/components/instant/DiceStage";
import { InstantGameShell } from "@/src/components/instant/InstantGameShell";
import { useRequireAuth } from "@/src/hooks/useAuth";
import { useInstantGame } from "@/src/hooks/useInstantGame";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

export default function DicePage() {
  useRequireAuth();
  const { amount, setAmount, balance, isPlaying, lastResult, roundKey, resetRound, play } = useInstantGame("dice");
  const [mode, setMode] = useState<"low" | "high" | "exact">("low");
  const [value, setValue] = useState<number | null>(3);

  async function handlePlay() {
    if (mode === "exact" && value === null) {
      toast.error("Pick a dice number");
      return;
    }

    try {
      await play(mode === "exact" ? { mode, value } : { mode });
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  }

  function handleNewRound() {
    resetRound();
    setMode("low");
    setValue(3);
  }

  return (
    <AppShell>
      <InstantGameShell
        title="Dice"
        subtitle="Low/High 1.9× · Exact number 5×"
        accentClass="bg-gradient-to-br from-blue-900 to-slate-950"
        balance={balance}
        amount={amount}
        onAmountChange={setAmount}
        isPlaying={isPlaying}
        canPlay={(mode !== "exact" || value !== null) && amount <= balance}
        playLabel={lastResult && !isPlaying ? "Roll again" : "Roll dice"}
        betModalTitle="Dice bet"
        hasResult={Boolean(lastResult && !isPlaying)}
        onNewRound={handleNewRound}
        onPlay={() => void handlePlay()}
        gameOrders="dice"
      >
        <DiceStage
          key={roundKey}
          mode={mode}
          value={value}
          isPlaying={isPlaying}
          result={lastResult}
          disabled={isPlaying}
          onModeChange={(nextMode) => {
            if (lastResult && !isPlaying) {
              resetRound();
            }
            setMode(nextMode);
          }}
          onValueChange={(nextValue) => {
            if (lastResult && !isPlaying) {
              resetRound();
            }
            setValue(nextValue);
          }}
        />
      </InstantGameShell>
    </AppShell>
  );
}
