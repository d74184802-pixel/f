export type InstantGameId =
  | "bomb"
  | "dice"
  | "plinko"
  | "wheel"
  | "roulette"
  | "andar-bahar"
  | "teen-patti"
  | "horse-racing"
  | "monopoly";

export interface InstantPlayResponse {
  betId: string;
  game: string;
  choice: Record<string, unknown>;
  outcome: Record<string, unknown>;
  won: boolean;
  amount: number;
  grossWin: number;
  payout: number;
  fee: number;
  netChange: number;
  balance: number;
  /** Bomb multi-round play (start / pick / cashout) */
  roundId?: string;
  status?: "active" | "loss" | "won";
  picks?: number[];
  mines?: number[];
  multiplier?: number;
}
