import type { ColorChoice } from "@/src/types/game.types";

export type RoundOrderBet = {
  id: string;
  roundId: string;
  userId: string;
  isMe: boolean;
  user: string;
  type: "COLOR" | "NUMBER";
  color: string | null;
  number: number | null;
  amount: number;
  createdAt: string;
  isBot?: boolean;
};

export type OrderRow = {
  id: string;
  period: string;
  user: string;
  select: string;
  selectColor: ColorChoice | "pending";
  point: number;
  isMe: boolean;
  isBot?: boolean;
};
