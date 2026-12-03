"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getRoundBetsApi } from "@/src/api/bet.api";
import { getSocket } from "@/src/services/socket";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useGameStore } from "@/src/store/useGameStore";
import { mergeEveryoneOrders, roundBetToOrderRow } from "@/src/utils/gameOrderBots";
import { formatRoundLabel } from "@/src/utils/round";
import type { Bet } from "@/src/types/game.types";
import type { OrderRow, RoundOrderBet } from "@/src/types/roundOrder.types";

function localBetToRoundOrder(bet: Bet, userId: string, phone: string | undefined): RoundOrderBet {
  return {
    id: bet.id,
    roundId: bet.roundId,
    userId,
    isMe: true,
    user: phone ? `***${phone.replace(/\D/g, "").slice(-3)}` : "***000",
    type: bet.color ? "COLOR" : "NUMBER",
    color: bet.color ? bet.color.toUpperCase() : null,
    number: bet.number,
    amount: bet.amount,
    createdAt: bet.placedAt,
  };
}

function upsertOrder(list: RoundOrderBet[], next: RoundOrderBet): RoundOrderBet[] {
  const index = list.findIndex((item) => item.id === next.id);

  if (index === -1) {
    return [next, ...list];
  }

  const copy = [...list];
  copy[index] = next;
  return copy;
}

function mergeLocalBets(
  remote: RoundOrderBet[],
  localBets: Bet[],
  userId: string,
  phone: string | undefined,
): RoundOrderBet[] {
  let merged = [...remote];

  for (const bet of localBets) {
    merged = upsertOrder(merged, localBetToRoundOrder(bet, userId, phone));
  }

  return merged;
}

function sortOrdersNewestFirst(list: RoundOrderBet[]): RoundOrderBet[] {
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function useRoundOrders(roundId: string) {
  const userId = useAuthStore((state) => state.user?.id ?? "");
  const phone = useAuthStore((state) => state.user?.phone);
  const localBets = useGameStore((state) => state.bets);

  const [orders, setOrders] = useState<RoundOrderBet[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const periodLabel = roundId ? formatRoundLabel({ roundId }) : "—";

  const refresh = useCallback(async () => {
    if (!roundId) {
      setOrders([]);
      return;
    }

    setIsLoading(true);

    try {
      const remote = await getRoundBetsApi(roundId);
      const roundLocalBets = localBets.filter((bet) => bet.roundId === roundId);
      setOrders(
        sortOrdersNewestFirst(
          userId
            ? mergeLocalBets(remote, roundLocalBets, userId, phone)
            : remote,
        ),
      );
    } catch {
      const roundLocalBets = localBets.filter((bet) => bet.roundId === roundId);
      setOrders(
        userId && roundLocalBets.length > 0
          ? sortOrdersNewestFirst(
              roundLocalBets.map((bet) => localBetToRoundOrder(bet, userId, phone)),
            )
          : [],
      );
    } finally {
      setIsLoading(false);
    }
  }, [localBets, phone, roundId, userId]);

  useEffect(() => {
    setOrders([]);
  }, [roundId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!roundId) {
      return;
    }

    const socket = getSocket();

    const onRoundBet = (bet: RoundOrderBet) => {
      if (bet.roundId !== roundId) {
        return;
      }

      setOrders((current) => sortOrdersNewestFirst(upsertOrder(current, bet)));
    };

    socket.on("connect", refresh);
    socket.on("round:bet", onRoundBet);

    return () => {
      socket.off("connect", refresh);
      socket.off("round:bet", onRoundBet);
    };
  }, [roundId, refresh]);

  const everyoneRows = useMemo(() => {
    const rows = sortOrdersNewestFirst(orders).map((bet) =>
      roundBetToOrderRow(bet, periodLabel),
    );

    if (rows.length > 0) {
      return rows.slice(0, 50);
    }

    return mergeEveryoneOrders([], roundId);
  }, [orders, periodLabel, roundId]);

  const myRows = useMemo(
    () => everyoneRows.filter((row) => row.isMe && !row.isBot),
    [everyoneRows],
  );

  return {
    myRows,
    everyoneRows,
    isLoading,
    refresh,
  };
}
