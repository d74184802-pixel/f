import { io, type Socket } from "socket.io-client";
import { ENV } from "@/src/config/env";
import { getAuthToken } from "@/src/lib/auth/session";
import type { QueueOutcome } from "@/src/types/admin.types";
import type { BetPlacedPayload, PublishedResultPayload } from "@/src/types/admin.types";
import type { GameRound } from "@/src/types/game.types";

export interface ServerToClientEvents {
  "timer:update": (data: { timer: number }) => void;
  "result:published": (data: {
    result?: { number: number; colors: string[] };
    won?: boolean;
    winAmount?: number;
    updatedBalance?: number;
  }) => void;
  "admin:queueUpdated": (
    data: QueueOutcome[] | { current?: QueueOutcome; nextFive?: QueueOutcome[]; queue?: QueueOutcome[] },
  ) => void;
  "round:update": (round: GameRound) => void;
  "round:result": (result: unknown) => void;
  "wallet:update": (data: number | { balance?: number; updatedBalance?: number }) => void;
  "admin:bet-placed": (payload: BetPlacedPayload) => void;
  "admin:publish-result": (payload: PublishedResultPayload) => void;
  "admin:round-sync": (roundId: string | null) => void;
}

export interface ClientToServerEvents {
  "round:join": (roundId: string) => void;
  "admin:bet-placed": (payload: BetPlacedPayload) => void;
  "admin:publish-result": (payload: PublishedResultPayload) => void;
  "admin:round-sync": (roundId: string | null) => void;
}

export type GameSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export const socket: GameSocket = io(ENV.SOCKET_URL, {
  autoConnect: false,
  transports: ["websocket"],
  reconnection: true,
  reconnectionAttempts: 8,
  reconnectionDelay: 1000,
});

export function getSocket(): GameSocket {
  return socket;
}

export function applySocketAuth(): void {
  const token = getAuthToken();
  socket.auth = token ? { token } : {};
}

export function connectSocket(): void {
  if (typeof window === "undefined") {
    return;
  }

  applySocketAuth();

  if (!getAuthToken()) {
    socket.disconnect();
    return;
  }

  if (!socket.connected) {
    socket.connect();
  }
}

export function disconnectSocket(): void {
  socket.disconnect();
  socket.auth = {};
}
