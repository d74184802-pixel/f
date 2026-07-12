"use client";

import { AppShell } from "@/src/components/layout/AppShell";
import { BombStage } from "@/src/components/instant/BombStage";
import { InstantGameShell } from "@/src/components/instant/InstantGameShell";
import { useRequireAuth } from "@/src/hooks/useAuth";
import { useBombGame } from "@/src/hooks/useBombGame";

export default function BombPage() {
  useRequireAuth();
  const {
    amount,
    setAmount,
    balance,
    targetMultiplier,
    setTargetMultiplier,
    phase,
    picks,
    safePicks,
    multiplier,
    mines,
    won,
    unconfirmedTiles,
    bombTile,
    isStarting,
    isCashingOut,
    roundKey,
    roundId,
    resetRound,
    start,
    pick,
    cashout,
  } = useBombGame();

  const active = phase === "active";

  return (
    <AppShell>
      <InstantGameShell
        title="Bomb"
        subtitle=""
        accentClass="bg-gradient-to-b from-[#1d1f26] via-[#191b21] to-[#15161b]"
        scrollableLayout
        hidePrimaryAction
        hideBetPanel
        compactOrders
        balance={balance}
        amount={amount}
        onAmountChange={setAmount}
        isPlaying={isStarting || isCashingOut || active}
        canPlay={false}
        playLabel=""
        onPlay={() => undefined}
        gameOrders="bomb"
        ordersRoundId={roundId ?? undefined}
      >
        <BombStage
          key={roundKey}
          phase={phase}
          picks={picks}
          safePicks={safePicks}
          multiplier={multiplier}
          targetMultiplier={targetMultiplier}
          mines={mines}
          won={won}
          unconfirmedTiles={unconfirmedTiles}
          bombTile={bombTile}
          isStarting={isStarting}
          isCashingOut={isCashingOut}
          canStart={amount <= balance}
          amount={amount}
          balance={balance}
          onAmountChange={setAmount}
          onTargetChange={setTargetMultiplier}
          onStart={() => void start()}
          onCashout={() => void cashout()}
          onReset={resetRound}
          onPick={(tile) => void pick(tile)}
        />
      </InstantGameShell>
    </AppShell>
  );
}
