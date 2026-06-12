export type InstantGameId = "bomb" | "dice" | "plinko" | "wheel";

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
}
