"use client";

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
  const { bets, failed } = useEveryoneFeed("aviator", activeRound);
  const myBets = useAviatorStore(state => state.myBets);
  const period = activeRound ? formatRoundLabel({ roundId: activeRound }) : "";
  const rows: GameOrderRow[] = bets.map(bet => ({
    id: bet.id, period, user: bet.user, point: bet.amount, isMe: bet.isMe || myBets.some(mine => mine.id === bet.id),
    select: bet.multiplier ? formatMultiplier(bet.multiplier) : `P${bet.slot}`,
    selectTone: bet.multiplier ? "emerald" : "pending",
  }));
  return <EveryoneOrdersTable rows={rows} variant={variant} compact={compact}
    emptyMessage={failed ? "Reconnecting to orders…" : "Waiting for round orders…"} />;
}
