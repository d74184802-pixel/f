import { normalizeAviatorBet, sanitizeAviatorRound } from "@/src/api/aviator.api";
import { getSocket } from "@/src/services/socket";
import { useAviatorStore } from "@/src/store/useAviatorStore";
import type { AviatorBet, AviatorPublicCashout, AviatorRound } from "@/src/types/aviator.types";

const AVIATOR_EVENTS = ["aviator:round", "aviator:tick", "aviator:crash", "aviator:settled", "aviator:cashout"] as const;

function onAviatorRound(round: AviatorRound): void {
  useAviatorStore.getState().syncRound(sanitizeAviatorRound(round));
}

function onAviatorTick(data: { roundId: string; multiplier: number; phase?: AviatorRound["phase"] }): void {
  useAviatorStore.getState().syncTick(data);
}

function onAviatorCrash(data: { roundId: string; crashPoint: number }): void {
  useAviatorStore.getState().syncCrash(data);
}

function onAviatorSettled(data: { bet: AviatorBet; updatedBalance?: number; winAmount?: number }): void {
  useAviatorStore.getState().syncSettlement({
    bet: normalizeAviatorBet(data.bet as unknown as Parameters<typeof normalizeAviatorBet>[0]),
    updatedBalance: data.updatedBalance,
  });
}

function onAviatorCashout(item: AviatorPublicCashout): void {
  useAviatorStore.getState().pushLiveCashout(item);
}

export function joinAviatorRoom(): void {
  const socket = getSocket();
  if (socket.connected) {
    socket.emit("aviator:join");
  }
}

export function bindAviatorSocketListeners(): void {
  const socket = getSocket();
  socket.on("aviator:round", onAviatorRound);
  socket.on("aviator:tick", onAviatorTick);
  socket.on("aviator:crash", onAviatorCrash);
  socket.on("aviator:settled", onAviatorSettled);
  socket.on("aviator:cashout", onAviatorCashout);
}

export function clearAviatorSocketListeners(): void {
  const socket = getSocket();
  for (const event of AVIATOR_EVENTS) {
    socket.removeAllListeners(event);
  }
}
