"use client";

import toast from "react-hot-toast";
import { normalizeGameRound } from "@/src/api/results.api";
import { isAdminRole } from "@/src/lib/auth/roles";
import {
  applyAgentPendingSync,
  handleAgentAddMoneyRequest,
  resetAgentPendingSeen,
} from "@/src/lib/notifications/agentPaymentSync";
import { pushPaymentStatusNotification } from "@/src/lib/notifications/pushAppNotification";
import { bindAviatorSocketListeners, clearAviatorSocketListeners, joinAviatorRoom } from "@/src/lib/socket/aviatorSocket";
import { getSocket } from "@/src/services/socket";
import { useAddMoneyStore } from "@/src/store/useAddMoneyStore";
import { useAdminStore } from "@/src/store/useAdminStore";
import { useAgentStore } from "@/src/store/useAgentStore";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useGameStore } from "@/src/store/useGameStore";
import { useWalletStore } from "@/src/store/useWalletStore";
import type { ProtectionModePayload, QueueOutcome } from "@/src/types/admin.types";
import type { GameRound } from "@/src/types/game.types";
import type { UserRole } from "@/src/types/auth.types";

interface ResultPublishedPayload {
  roundId?: string;
  roundNumber?: number;
  settledAt?: string;
  result?: {
    number: number;
    color?: string;
    result?: string;
    colors?: string[];
  };
  won?: boolean;
  winAmount?: number;
  updatedBalance?: number;
}

type WalletUpdatePayload = number | { balance?: number; updatedBalance?: number };

type PaymentStatusPayload = {
  updatedBalance?: number;
  balance?: number;
  message?: string;
  requestId?: string;
  remarks?: string;
};

let listenersBound = false;

const recentPaymentEvents = new Set<string>();
const PAYMENT_DEDUPE_MS = 15_000;

function shouldHandlePaymentEvent(kind: string, requestId?: string, fallback?: string): boolean {
  const key = requestId ? `${kind}:${requestId}` : fallback ? `${kind}:${fallback}` : null;
  if (!key) {
    return true;
  }

  if (recentPaymentEvents.has(key)) {
    return false;
  }

  recentPaymentEvents.add(key);
  window.setTimeout(() => {
    recentPaymentEvents.delete(key);
  }, PAYMENT_DEDUPE_MS);

  return true;
}

const SHARED_EVENTS = [
  "connect",
  "timer:update",
  "result:published",
  "round:update",
  "wallet:update",
  "payment-confirmed",
  "payment-rejected",
  "payment-expired",
  "agents:presence",
] as const;

const ROLE_EVENTS = [
  "admin:queueUpdated",
  "admin:followQueueChanged",
  "admin:bet-placed",
  "admin:protectionMode",
  "agent:pending-sync",
  "agent:add-money-request",
] as const;

function clearListenerChannels(socket: ReturnType<typeof getSocket>): void {
  for (const event of SHARED_EVENTS) {
    socket.removeAllListeners(event);
  }

  for (const event of ROLE_EVENTS) {
    socket.removeAllListeners(event);
  }
}

function applyBackendBalance(balance: number): void {
  useAuthStore.getState().applyBalanceFromBackend(balance);
  useGameStore.getState().applyWalletBalanceFromBackend(balance);
}

function joinCurrentRound(): void {
  const roundId = useGameStore.getState().currentRound?.id;
  if (roundId) {
    getSocket().emit("round:join", roundId);
  }
}

function refreshWalletSurfaces(): void {
  void useAuthStore.getState().refreshUser().catch(() => undefined);
  void useWalletStore.getState().hydrateWallet().catch(() => undefined);
  void useAddMoneyStore.getState().fetchHistory().catch(() => undefined);
}

function onSocketConnect(): void {
  const socket = getSocket();
  const role = useAuthStore.getState().role;
  socket.emit("wallet:join");
  joinAviatorRoom();
  if (role === "agent") {
    socket.emit("agent:join");
  }
  void useGameStore.getState().hydrateRound().catch(() => undefined);

  if (useGameStore.getState().results.length === 0) {
    void useGameStore.getState().hydrateResults(12).catch(() => undefined);
  }

  if (isAdminRole(role)) {
    void useAdminStore.getState().fetchUpcomingQueue({ silent: true }).catch(() => undefined);
  }

  joinCurrentRound();
}

function onRoundUpdate(round: GameRound & { roundId?: string }): void {
  const normalized = normalizeGameRound({
    id: round.roundId ?? round.id,
    roundId: round.roundId ?? round.id,
    roundNumber: round.roundNumber,
    startsAt: round.startsAt,
    endsAt: round.endsAt,
    phase: round.phase,
    timer: round.timer,
  });

  useGameStore.getState().syncRound(normalized);

  if (typeof round.timer === "number") {
    useGameStore.getState().setTimer(round.timer);
  }

  joinCurrentRound();
}

function onResultPublished(data: ResultPublishedPayload): void {
  if (data.result) {
    useGameStore.getState().handlePublishedResult({
      ...data.result,
      roundId: data.roundId,
      roundNumber: data.roundNumber,
      settledAt: data.settledAt,
    });
  }

  if (typeof data.updatedBalance === "number") {
    applyBackendBalance(data.updatedBalance);
  }

  if (typeof data.won === "boolean") {
    useGameStore.setState({ lastOutcome: data.won ? "won" : "lost" });
  }

  useAdminStore.getState().bumpHistoryRefresh();
  useAdminStore.getState().bumpAnalyticsRefresh();

  if (isAdminRole(useAuthStore.getState().role)) {
    void useAdminStore.getState().fetchUpcomingQueue({ silent: true }).catch(() => undefined);
  }
}

function onWalletUpdate(data: WalletUpdatePayload): void {
  const balance = typeof data === "number" ? data : data.updatedBalance ?? data.balance;
  if (typeof balance !== "number") {
    return;
  }
  applyBackendBalance(balance);
}

function onPaymentConfirmed(data?: PaymentStatusPayload): void {
  if (
    !shouldHandlePaymentEvent(
      "payment_confirmed",
      data?.requestId,
      typeof data?.balance === "number" ? String(data.balance) : undefined,
    )
  ) {
    return;
  }

  const balance = data?.updatedBalance ?? data?.balance;
  if (typeof balance === "number") {
    applyBackendBalance(balance);
  }
  const message = data?.message ?? "Payment confirmed";
  toast.success(message);
  pushPaymentStatusNotification("payment_confirmed", message, data?.requestId);
  refreshWalletSurfaces();
}

function onPaymentRejected(data?: PaymentStatusPayload): void {
  if (!shouldHandlePaymentEvent("payment_rejected", data?.requestId, data?.remarks)) {
    return;
  }

  const message = data?.message ?? data?.remarks ?? "Payment rejected";
  toast.error(message);
  pushPaymentStatusNotification("payment_rejected", message, data?.requestId);
  refreshWalletSurfaces();
}

function onPaymentExpired(data?: PaymentStatusPayload): void {
  if (!shouldHandlePaymentEvent("payment_expired", data?.requestId, data?.message)) {
    return;
  }

  const message = data?.message ?? "Payment request expired";
  toast(message);
  pushPaymentStatusNotification("payment_expired", message, data?.requestId);
  refreshWalletSurfaces();
}

function onAgentsPresence(payload: { agentId: string; isOnline: boolean }): void {
  useAgentStore.getState().applyAgentPresence(payload.agentId, payload.isOnline);
}

function onAdminQueueUpdated(
  data: QueueOutcome[] | { current?: QueueOutcome; nextFive?: QueueOutcome[]; queue?: QueueOutcome[] },
): void {
  useAdminStore.getState().syncUpcoming(data);
}

function onAdminBetPlaced(): void {
  useAdminStore.getState().bumpAnalyticsRefresh();
  void useAdminStore.getState().fetchRiskDashboard({ silent: true }).catch(() => undefined);
}

function onAdminFollowQueueChanged(payload: { enabled: boolean }): void {
  useAdminStore.getState().syncFollowQueueResult(payload.enabled);
}

function onAdminProtectionMode(payload: ProtectionModePayload): void {
  useAdminStore.getState().setProtectionFromSocket(payload);
}

function onTimerUpdate(data: { timer: number }): void {
  useGameStore.getState().setTimer(data.timer);
}

function bindSharedListeners(socket: ReturnType<typeof getSocket>): void {
  socket.on("connect", onSocketConnect);
  socket.on("timer:update", onTimerUpdate);
  socket.on("result:published", onResultPublished);
  socket.on("round:update", onRoundUpdate);
  socket.on("wallet:update", onWalletUpdate);
  socket.on("payment-confirmed", onPaymentConfirmed);
  socket.on("payment-rejected", onPaymentRejected);
  socket.on("payment-expired", onPaymentExpired);
  socket.on("agents:presence", onAgentsPresence);
}

function bindRoleListeners(socket: ReturnType<typeof getSocket>, role: UserRole): void {
  if (isAdminRole(role)) {
    socket.on("admin:queueUpdated", onAdminQueueUpdated);
    socket.on("admin:followQueueChanged", onAdminFollowQueueChanged);
    socket.on("admin:bet-placed", onAdminBetPlaced);
    socket.on("admin:protectionMode", onAdminProtectionMode);
  }

  if (role === "agent") {
    socket.on("agent:pending-sync", applyAgentPendingSync);
    socket.on("agent:add-money-request", handleAgentAddMoneyRequest);
    if (socket.connected) {
      socket.emit("agent:join");
    }
  } else {
    resetAgentPendingSeen();
  }
}

export function syncSocketListeners(role: UserRole): void {
  const socket = getSocket();

  clearListenerChannels(socket);
  clearAviatorSocketListeners();
  bindSharedListeners(socket);
  bindAviatorSocketListeners();
  bindRoleListeners(socket, role);
  listenersBound = true;

  if (socket.connected) {
    onSocketConnect();
  }
}

export function clearSocketListeners(): void {
  if (!listenersBound) {
    return;
  }

  clearListenerChannels(getSocket());
  clearAviatorSocketListeners();
  listenersBound = false;
  recentPaymentEvents.clear();
}

export function isSocketListenersBound(): boolean {
  return listenersBound;
}
