"use client";

import { useEffect, useState } from "react";
import { normalizeGameRound } from "@/src/api/results.api";
import { isAdminRole } from "@/src/lib/auth/roles";
import { connectSocket, disconnectSocket, getSocket } from "@/src/services/socket";
import { useAdminStore } from "@/src/store/useAdminStore";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useGameStore } from "@/src/store/useGameStore";
import type { GameRound } from "@/src/types/game.types";
import type { QueueOutcome } from "@/src/types/admin.types";

interface ResultPublishedPayload {
  result?: { number: number; colors: string[] };
  won?: boolean;
  winAmount?: number;
  updatedBalance?: number;
}

type WalletUpdatePayload = number | { balance?: number; updatedBalance?: number };

function applyBackendBalance(balance: number): void {
  useAuthStore.getState().applyBalanceFromBackend(balance);
  useGameStore.getState().applyWalletBalanceFromBackend(balance);
}

export function useSocket(): { isConnected: boolean; isMocked: boolean } {
  const [isConnected, setIsConnected] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const role = useAuthStore((state) => state.role);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated) {
      disconnectSocket();
      setIsConnected(false);
      return;
    }

    connectSocket();
  }, [hasHydrated, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const socket = getSocket();

    const joinCurrentRound = (): void => {
      const roundId = useGameStore.getState().currentRound?.id;
      if (roundId) {
        socket.emit("round:join", roundId);
      }
    };

    const onConnect = (): void => {
      setIsConnected(true);
      joinCurrentRound();
    };

    const onDisconnect = (): void => {
      setIsConnected(false);
    };

    const onRoundUpdate = (round: GameRound & { roundId?: string }): void => {
      useGameStore.getState().syncRound(
        normalizeGameRound({
          id: round.roundId ?? round.id,
          roundId: round.roundId ?? round.id,
          roundNumber: round.roundNumber,
          startsAt: round.startsAt,
          endsAt: round.endsAt,
          phase: round.phase,
        }),
      );
      joinCurrentRound();
    };

    const refreshResults = (): void => {
      void useGameStore.getState().hydrateResults(5).catch(() => undefined);
    };

    const onRoundResult = (): void => {
      refreshResults();
    };

    const onTimerUpdate = (data: { timer: number }): void => {
      useGameStore.getState().setTimer(data.timer);
    };

    const onResultPublished = (data: ResultPublishedPayload): void => {
      if (data.result) {
        useGameStore.getState().handlePublishedResult(data.result);
      }

      if (typeof data.updatedBalance === "number") {
        applyBackendBalance(data.updatedBalance);
      }

      if (typeof data.won === "boolean") {
        useGameStore.setState({ lastOutcome: data.won ? "won" : "lost" });
      }

      refreshResults();
      useAdminStore.getState().bumpHistoryRefresh();
      useAdminStore.getState().bumpAnalyticsRefresh();
    };

    const onWalletUpdate = (data: WalletUpdatePayload): void => {
      const balance = typeof data === "number" ? data : data.updatedBalance ?? data.balance;
      if (typeof balance !== "number") {
        return;
      }
      applyBackendBalance(balance);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("timer:update", onTimerUpdate);
    socket.on("result:published", onResultPublished);
    socket.on("round:update", onRoundUpdate);
    socket.on("round:result", onRoundResult);
    socket.on("wallet:update", onWalletUpdate);

    const onAdminQueueUpdated = (
      data: QueueOutcome[] | { current?: QueueOutcome; nextFive?: QueueOutcome[]; queue?: QueueOutcome[] },
    ): void => {
      useAdminStore.getState().syncUpcoming(data);
    };

    const onAdminBetPlaced = (): void => {
      useAdminStore.getState().bumpAnalyticsRefresh();
    };

    if (isAdminRole(role)) {
      socket.on("admin:queueUpdated", onAdminQueueUpdated);
      socket.on("admin:bet-placed", onAdminBetPlaced);
    }

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("timer:update", onTimerUpdate);
      socket.off("result:published", onResultPublished);
      socket.off("round:update", onRoundUpdate);
      socket.off("round:result", onRoundResult);
      socket.off("wallet:update", onWalletUpdate);
      socket.off("admin:queueUpdated", onAdminQueueUpdated);
      socket.off("admin:bet-placed", onAdminBetPlaced);
    };
  }, [isAuthenticated, role]);

  return { isConnected, isMocked: false };
}
