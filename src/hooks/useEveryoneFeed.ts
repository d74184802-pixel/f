"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/src/services/socket";
import { api } from "@/src/api/axios";
import { useAuthStore } from "@/src/store/useAuthStore";
import type { InstantGameId } from "@/src/types/instant.types";

interface FeedOrder {
  id: string;
  amount: number;
  user: string;
  isMe: boolean;
  choice?: Record<string, unknown>;
  outcome?: Record<string, unknown>;
  slot?: number;
  multiplier?: number | null;
}

export function useEveryoneFeed(game: InstantGameId | "aviator", roundId?: string) {
  const userId = useAuthStore(state => state.user?.id);
  const key = JSON.stringify([userId, game, roundId]);
  const [snapshot, setSnapshot] = useState<{key: string; bets: FeedOrder[]}>();
  const [failed, setFailed] = useState("");
  useEffect(() => {
    if (!userId || (game === "aviator" && !roundId)) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let busy = false;
    const socket = game === "aviator" ? getSocket() : undefined;
    let arrivals: FeedOrder[] = [];
    function onOrder(order: Omit<FeedOrder, "isMe"> & { roundId: string }) {
      if (order.roundId !== roundId) return;
      const bet = { ...order, isMe: false };
      if (busy) arrivals = [bet, ...arrivals].slice(0, 50);
      setSnapshot(previous => {
        const bets = previous?.key === key ? previous.bets : [];
        return bets.some(item => item.id === bet.id)
          ? previous : { key, bets: [bet, ...bets].slice(0, 50) };
      });
    }
    socket?.on("aviator:order", onOrder);
    async function refresh() {
      clearTimeout(timer);
      if (busy || document.hidden || controller.signal.aborted) return;
      busy = true;
      arrivals = [];
      try {
        const { data } = await api.get<{bets: FeedOrder[]}>(`/api/instant/${game}/everyone`, {
          params: { roundId }, signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          const known = new Set(data.bets.map(bet => bet.id));
          const newer = arrivals.filter(bet => !known.has(bet.id));
          setSnapshot({ key, bets: [...newer, ...data.bets].slice(0, 50) });
          setFailed("");
        }
      } catch {
        if (!controller.signal.aborted) setFailed(key);
      } finally {
        busy = false;
        if (!controller.signal.aborted && !document.hidden) timer = setTimeout(refresh, 3000);
      }
    }
    void refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      socket?.off("aviator:order", onOrder);
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [key, game, roundId, userId]);
  return { bets: snapshot?.key === key ? snapshot.bets : [], failed: failed === key, loaded: snapshot?.key === key };
}
