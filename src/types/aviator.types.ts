export type AviatorPhase = "betting" | "flying" | "crashed" | "cooldown";

export type AviatorBetSlot = 1 | 2;

export type AviatorBetStatus = "pending" | "active" | "cashed_out" | "lost" | "cancelled";

export interface AviatorRound {
  id: string;
  roundNumber?: number;
  phase: AviatorPhase;
  bettingEndsAt: string;
  flyingStartedAt?: string;
  crashedAt?: string;
  crashPoint?: number;
  currentMultiplier?: number;
  serverTime?: string;
}

export interface AviatorBet {
  id: string;
  roundId: string;
  slot: AviatorBetSlot;
  amount: number;
  autoCashOut?: number | null;
  status: AviatorBetStatus;
  cashOutMultiplier?: number | null;
  payout?: number;
  placedAt: string;
}

export interface AviatorCrashHistoryItem {
  roundId: string;
  roundNumber?: number;
  crashPoint: number;
  settledAt: string;
}

export interface AviatorPublicCashout {
  id: string;
  player: string;
  multiplier: number;
  winAmount: number;
  slot?: AviatorBetSlot;
}

export interface AviatorGameState {
  round: AviatorRound | null;
  myBets: AviatorBet[];
  recentCrashes: AviatorCrashHistoryItem[];
  liveCashouts?: AviatorPublicCashout[];
  updatedBalance?: number;
  /** When true, game loop is paused (AVIATOR_PAUSED / admin setting). */
  paused?: boolean;
}

export interface PlaceAviatorBetPayload {
  roundId: string;
  slot: AviatorBetSlot;
  amount: number;
  autoCashOut?: number;
}

export interface CashOutAviatorPayload {
  roundId: string;
  betId: string;
}
