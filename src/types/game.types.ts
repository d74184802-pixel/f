export type ColorChoice = "red" | "green" | "violet";

export type NumberChoice = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type RoundPhase = "betting" | "locked" | "result";

export interface GameRound {
  id: string;
  roundNumber?: number;
  startsAt: string;
  endsAt: string;
  phase: RoundPhase;
  timer?: number;
}

export interface Bet {
  id: string;
  roundId: string;
  color: ColorChoice | null;
  number: NumberChoice | null;
  amount: number;
  placedAt: string;
  status: "pending" | "won" | "lost";
  payout: number;
}

export interface GameResult {
  roundId: string;
  roundNumber?: number;
  number: NumberChoice;
  colors: ColorChoice[];
  color: ColorChoice;
  settledAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  player: string;
  color: ColorChoice;
  amount: number;
  payout: number;
}

export interface PlaceBetPayload {
  roundId: string;
  color: ColorChoice | null;
  number: NumberChoice | null;
  amount: number;
}
