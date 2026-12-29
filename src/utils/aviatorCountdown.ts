import { AVIATOR_BETTING_SECONDS } from "./aviator.constants";
import type { AviatorRound } from "@/src/types/aviator.types";

// Convert the server's remaining duration to a local monotonic deadline on receipt.
export function bettingDeadline(round: AviatorRound | null): number {
  if (round?.phase !== "betting") return 0;
  const snapshot = round.serverTime ? Date.parse(round.serverTime) : Date.now();
  const remaining = Date.parse(round.bettingEndsAt) - snapshot;
  if (!Number.isFinite(remaining) || remaining <= 0) return 0;
  return performance.now() + Math.min(remaining, AVIATOR_BETTING_SECONDS * 1000);
}

export function countdownSeconds(deadline: number): number {
  return Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
}
