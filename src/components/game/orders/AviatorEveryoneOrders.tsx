"use client";

import { useEffect, useState } from "react";
import { buildBotOrders } from "@/src/utils/gameOrderBots";
import { EveryoneOrdersTable } from "./EveryoneOrdersTable";
import { useEveryoneFeed } from "@/src/hooks/useEveryoneFeed";
import { useAviatorStore } from "@/src/store/useAviatorStore";
import { formatMultiplier } from "@/src/utils/aviatorMath";
import { formatRoundLabel } from "@/src/utils/round";
import type { GameOrderRow } from "@/src/types/gameOrders.types";

export function AviatorEveryoneOrders({ roundId, variant = "dark", compact = false }: {
  roundId?: string;
  variant?: "light" | "dark";
  compact?: boolean;
}) {
  const currentRound = useAviatorStore(state => state.round?.id);
  const activeRound = roundId || currentRound;
  const isMocked = useAviatorStore(state => state.isMocked);
  const { bets, failed, loaded } = useEveryoneFeed("aviator", isMocked ? undefined : activeRound);
  const myBets = useAviatorStore(state => state.myBets);
  const period = activeRound ? formatRoundLabel({ roundId: activeRound }) : "";
  const confirmed = myBets.filter(bet =>
    bet.roundId === activeRound && bet.status !== "cancelled" && !bet.id.startsWith("pending_")
  );
  const remoteIds = new Set(bets.map(bet => bet.id));
  const localRows: GameOrderRow[] = confirmed
    .filter(bet => !remoteIds.has(bet.id))
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt))
    .map(bet => ({
      id: bet.id, period, user: "You", point: bet.amount, isMe: true,
      select: bet.cashOutMultiplier ? formatMultiplier(bet.cashOutMultiplier) : `P${bet.slot}`,
      selectTone: bet.cashOutMultiplier ? "emerald" : "pending",
    }));
  const rows: GameOrderRow[] = bets.map(bet => {
    const mine = confirmed.find(item => item.id === bet.id);
    const multiplier = mine?.cashOutMultiplier ?? bet.multiplier;
    return {
      id: bet.id, period, user: bet.user, point: bet.amount, isMe: bet.isMe || Boolean(mine),
      select: multiplier ? formatMultiplier(multiplier) : `P${bet.slot}`,
      selectTone: multiplier ? "emerald" : "pending",
    };
  });
  let emptyMessage = "No bets placed in this round yet.";
  if (!activeRound) emptyMessage = "Waiting for the next round…";
  else if (failed) emptyMessage = "Could not load round orders. Reconnecting…";
  else if (!loaded && !isMocked) emptyMessage = "Loading round orders…";

  const liveRows = [...localRows, ...rows].slice(0, 50);
  if (!activeRound || failed || (!loaded && !isMocked)) {
    return <EveryoneOrdersTable rows={liveRows} variant={variant} compact={compact} emptyMessage={emptyMessage} />;
  }
  return <RoundOrders key={activeRound} roundId={activeRound} period={period}
    liveRows={liveRows} variant={variant} compact={compact} />;
}

function RoundOrders({ roundId, period, liveRows, variant, compact }: {
  roundId: string;
  period: string;
  liveRows: GameOrderRow[];
  variant: "light" | "dark";
  compact: boolean;
}) {
  const betting = useAviatorStore(state => state.round?.phase === "betting");
  const [count, setCount] = useState(1);
  useEffect(() => {
    if (!betting || count >= 6) return;
    const timer = setTimeout(() => setCount(count + 1), 800);
    return () => clearTimeout(timer);
  }, [betting, count]);

  const bots: GameOrderRow[] = buildBotOrders(roundId, Math.min(count, 50 - liveRows.length))
    .map((bet, index) => ({
      id: bet.id, period, user: bet.user, point: bet.amount,
      select: index % 2 === 0 ? "P1" : "P2", selectTone: "pending" as const, isBot: true,
    })).reverse();
  return <EveryoneOrdersTable rows={[...liveRows, ...bots]} simulatedGroupLabel="Simulated orders" variant={variant} compact={compact} />;
}
