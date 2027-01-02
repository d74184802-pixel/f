import { io, type Socket } from "socket.io-client";
import { ENV } from "@/src/config/env";
import { getAuthToken } from "@/src/lib/auth/session";
import type {
  BetPlacedPayload,
  ProtectionModePayload,
  PublishedResultPayload,
  QueueOutcome,
} from "@/src/types/admin.types";
import type { AgentPendingRequest } from "@/src/types/agent.types";
import type { AviatorBet, AviatorPhase, AviatorPublicCashout, AviatorRound } from "@/src/types/aviator.types";
import type { GameRound } from "@/src/types/game.types";
import type { RoundOrderBet } from "@/src/types/roundOrder.types";

export interface ServerToClientEvents {
  "rewards:changed": () => void;
  "parity:changed": (kind: "bets" | "control" | "settlement") => void;
  "timed:changed": (payload: {
    game: "PARITY" | "SAPRE";
    kind: "bets" | "control" | "settlement";
  }) => void;
  "timed:result": (payload: {
    game: "PARITY" | "SAPRE";
    roundId: string;
    resultNumber: number;
    resultColor: string;
    settledAt: string;
  }) => void;
  "timed:queueUpdated": (payload: {
    game: "PARITY" | "SAPRE";
    at: string;
  }) => void;
  "timed:order": (payload: {
    id: string;
    game: "PARITY" | "SAPRE";
    roundId: string;
    user: string;
    isMe: false;
    amount: number;
    color: string | null;
    number: number | null;
    status: string;
    createdAt: string;
  }) => void;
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
  "admin:followQueueChanged": (data: { enabled: boolean }) => void;
  "round:update": (round: GameRound) => void;
  "round:bet": (bet: RoundOrderBet) => void;
  "round:result": (result: unknown) => void;
  "wallet:update": (data: number | { balance?: number; updatedBalance?: number }) => void;
  "payment-confirmed": (payload?: {
    updatedBalance?: number;
    balance?: number;
    message?: string;
    requestId?: string;
  }) => void;
  "payment-rejected": (payload?: { message?: string; remarks?: string; requestId?: string }) => void;
  "payment-expired": (payload?: { message?: string; requestId?: string }) => void;
  /** Fired when an agent logs in or out (socket presence). */
  "agents:presence": (payload: { agentId: string; isOnline: boolean }) => void;
  /** Full pending list sent after `agent:join` (no alert). */
  "agent:pending-sync": (requests: AgentPendingRequest[]) => void;
  /** Fired when a user submits a new add-money request for this agent. */
  "agent:add-money-request": (payload: AgentPendingRequest) => void;
  "admin:bet-placed": (payload: BetPlacedPayload) => void;
  "admin:protectionMode": (payload: ProtectionModePayload) => void;
  "admin:publish-result": (payload: PublishedResultPayload) => void;
  "admin:round-sync": (roundId: string | null) => void;
  "aviator:round": (round: AviatorRound) => void;
  "aviator:tick": (data: { roundId: string; multiplier: number; phase?: AviatorPhase }) => void;
  "aviator:crash": (data: { roundId: string; crashPoint: number }) => void;
  "aviator:settled": (data: { bet: AviatorBet; updatedBalance?: number; winAmount?: number }) => void;
  "aviator:order": (order: { id: string; roundId: string; slot: number; amount: number; user: string }) => void;
  "aviator:cashout": (item: AviatorPublicCashout) => void;
}

export interface ClientToServerEvents {
  "parity:join": () => void;
  "parity:leave": () => void;
  "timed:join": (game: "PARITY" | "SAPRE") => void;
  "timed:leave": (game: "PARITY" | "SAPRE") => void;
  "round:join": (roundId: string) => void;
  "wallet:join": () => void;
  /** Join the authenticated agent room for payment-request alerts. */
  "agent:join": () => void;
  "admin:bet-placed": (payload: BetPlacedPayload) => void;
  "admin:publish-result": (payload: PublishedResultPayload) => void;
  "admin:round-sync": (roundId: string | null) => void;
  "aviator:join": () => void;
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
  if (token === "cookie-session") {
    socket.auth = callback => {
      void fetch("/api/auth/socket-ticket", { method: "POST", headers: { "X-Session-Mode": "cookie" } })
        .then(async response => { if (!response.ok) throw new Error(); return response.json(); })
        .then(({ ticket }) => callback({ ticket }))
        .catch(() => callback({ ticket: "unavailable" }));
    };
  } else {
    socket.auth = token ? { token } : {};
  }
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
