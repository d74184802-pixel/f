import type { InstantGameId } from "@/src/types/instant.types";
import type { ColorChoice } from "@/src/types/game.types";

export type GameOrdersGameId = "color" | "aviator" | InstantGameId;

export type OrderSelectTone = ColorChoice | "pending" | "emerald" | "amber" | "sky" | "rose";

export interface GameOrderRow {
  id: string;
  period: string;
  user: string;
  select: string;
  selectTone: OrderSelectTone;
  point: number;
  createdAt?: string;
  isMe?: boolean;
  isBot?: boolean;
}

export interface InstantSessionOrder {
  id: string;
  game: InstantGameId;
  roundId: string;
  amount: number;
  select: string;
  selectTone: OrderSelectTone;
  status: "won" | "lost" | "pending";
  payout: number;
  createdAt: string;
}
