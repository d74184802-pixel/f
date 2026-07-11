"use client";

import { useMemo } from "react";
import { useAviatorStore } from "@/src/store/useAviatorStore";
import { useAuthStore } from "@/src/store/useAuthStore";
import { EveryoneOrdersTable } from "@/src/components/game/orders/EveryoneOrdersTable";
import { formatMultiplier } from "@/src/utils/aviatorMath";
import { formatRoundLabel } from "@/src/utils/round";
import type { GameOrderRow } from "@/src/types/gameOrders.types";

const BOT_MASKS = ["***732", "***098", "***421", "***556", "***811", "***204"];
const BOT_AMOUNTS = [50, 100, 200, 500, 1000];

function maskedPhone(phone: string | undefined): string {
  const digits = phone?.replace(/\D/g, "") ?? "";
  return digits.length >= 3 ? `***${digits.slice(-3)}` : "***000";
}

function hashSeed(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function buildAviatorBotRows(seed: string, count: number, period: string): GameOrderRow[] {
  const hash = hashSeed(seed);

  return Array.from({ length: count }, (_, index) => ({
    id: `aviator-bot-${seed}-${index}`,
    period,
    user: BOT_MASKS[(hash + index * 11) % BOT_MASKS.length] ?? "***000",
    select: `P${((hash + index) % 2) + 1}`,
    selectTone: "pending" as const,
    point: BOT_AMOUNTS[(hash + index * 5) % BOT_AMOUNTS.length] ?? 50,
    isBot: true,
  }));
}

function mergeAviatorRows(real: GameOrderRow[], seed: string, period: string, minimum = 6): GameOrderRow[] {
  if (real.length >= minimum) {
    return real.slice(0, 50);
  }

  const existingUsers = new Set(real.map((row) => row.user));
  const bots = buildAviatorBotRows(seed, minimum - real.length, period).filter(
    (row) => !existingUsers.has(row.user),
  );

  return [...real, ...bots].slice(0, 50);
}

export function AviatorEveryoneOrders({
  roundId,
  variant = "dark",
  compact = false,
}: {
  roundId?: string;
  variant?: "light" | "dark";
  compact?: boolean;
}) {
  const liveCashouts = useAviatorStore((state) => state.liveCashouts);
  const myBets = useAviatorStore((state) => state.myBets);
  const round = useAviatorStore((state) => state.round);
  const phone = useAuthStore((state) => state.user?.phone);
  const userMask = maskedPhone(phone);

  const activeRoundId = roundId || round?.id || "";
  const period = activeRoundId ? formatRoundLabel({ roundId: activeRoundId }) : "Live";

  const rows = useMemo(() => {
    const cashoutRows: GameOrderRow[] = liveCashouts.map((item) => ({
      id: item.id,
      period,
      user: item.player,
      select: formatMultiplier(item.multiplier),
      selectTone: "emerald",
      point: item.winAmount,
    }));

    const betRows: GameOrderRow[] = myBets
      .filter((bet) => !activeRoundId || bet.roundId === activeRoundId)
      .map((bet) => ({
        id: bet.id,
        period,
        user: userMask,
        select: `P${bet.slot}`,
        selectTone: bet.status === "cashed_out" ? "emerald" : "pending",
        point: bet.amount,
        isMe: true,
      }));

    return mergeAviatorRows([...betRows, ...cashoutRows], activeRoundId || "aviator", period);
  }, [activeRoundId, liveCashouts, myBets, period, userMask]);

  return (
    <EveryoneOrdersTable
      rows={rows}
      emptyMessage={activeRoundId ? "No orders for this round yet." : "Waiting for the next round…"}
      variant={variant}
      compact={compact}
    />
  );
}
