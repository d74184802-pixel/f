"use client";

import { EveryoneOrdersTable } from "./EveryoneOrdersTable";
import { useEveryoneFeed } from "@/src/hooks/useEveryoneFeed";
import { formatInstantChoice } from "@/src/utils/instantOrderRows";
import type { InstantGameId } from "@/src/types/instant.types";

export function InstantEveryoneOrders({ game, variant = "light", compact = false }: {
  game: InstantGameId;
  roundId?: string;
  variant?: "light" | "dark";
  compact?: boolean;
}) {
  const { bets, failed } = useEveryoneFeed(game);
  const rows = bets.map(bet => ({
    id: bet.id, period: bet.id.slice(-6).toUpperCase(), user: bet.user,
    point: bet.amount, isMe: bet.isMe,
    ...formatInstantChoice(game, bet.choice ?? {}, bet.outcome ?? {}),
  }));
  return <EveryoneOrdersTable rows={rows} variant={variant} compact={compact}
    emptyMessage={failed ? "Reconnecting to orders…" : "Waiting for orders…"} />;
}
