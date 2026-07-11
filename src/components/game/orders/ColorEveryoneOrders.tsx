"use client";

import { useMemo } from "react";
import { useRoundOrders } from "@/src/hooks/useRoundOrders";
import { EveryoneOrdersTable } from "@/src/components/game/orders/EveryoneOrdersTable";
import type { GameOrderRow } from "@/src/types/gameOrders.types";
import type { OrderRow } from "@/src/types/roundOrder.types";

function toGameRows(rows: OrderRow[]): GameOrderRow[] {
  return rows.map((row) => ({
    id: row.id,
    period: row.period,
    user: row.user,
    select: row.select,
    selectTone: row.selectColor,
    point: row.point,
    isMe: row.isMe,
    isBot: row.isBot,
  }));
}

export function ColorEveryoneOrders({
  roundId,
  variant = "light",
  compact = false,
}: {
  roundId: string;
  variant?: "light" | "dark";
  compact?: boolean;
}) {
  const { everyoneRows, isLoading } = useRoundOrders(roundId);
  const rows = useMemo(() => toGameRows(everyoneRows), [everyoneRows]);

  return (
    <EveryoneOrdersTable
      rows={rows}
      isLoading={isLoading}
      emptyMessage="No orders for this round yet."
      variant={variant}
      compact={compact}
    />
  );
}
