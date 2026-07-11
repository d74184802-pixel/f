"use client";

import { useMemo } from "react";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useInstantOrdersStore } from "@/src/store/useInstantOrdersStore";
import { EveryoneOrdersTable } from "@/src/components/game/orders/EveryoneOrdersTable";
import { mergeInstantEveryoneOrders, sessionOrderToRow } from "@/src/utils/instantOrderRows";
import type { InstantGameId } from "@/src/types/instant.types";

function maskedPhone(phone: string | undefined): string {
  const digits = phone?.replace(/\D/g, "") ?? "";
  return digits.length >= 3 ? `***${digits.slice(-3)}` : "***000";
}

export function InstantEveryoneOrders({
  game,
  roundId,
  variant = "light",
  compact = false,
}: {
  game: InstantGameId;
  roundId?: string;
  variant?: "light" | "dark";
  compact?: boolean;
}) {
  const phone = useAuthStore((state) => state.user?.phone);
  const allOrders = useInstantOrdersStore((state) => state.orders);
  const sessionOrders = useMemo(
    () => allOrders.filter((order) => order.game === game),
    [allOrders, game],
  );
  const userMask = maskedPhone(phone);
  const seed = roundId ?? `${game}-session`;

  const rows = useMemo(() => {
    const real = sessionOrders.map((order) => sessionOrderToRow(order, userMask));
    return mergeInstantEveryoneOrders(real, game, seed, 6);
  }, [game, seed, sessionOrders, userMask]);

  return (
    <EveryoneOrdersTable
      rows={rows}
      emptyMessage="No orders yet. Be the first to play!"
      variant={variant}
      compact={compact}
    />
  );
}
