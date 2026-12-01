import { api } from "./axios";
import type { InstantGameId, InstantPlayResponse } from "@/src/types/instant.types";

export interface InstantHistoryBet {
  id: string;
  amount: number;
  choice: Record<string, unknown>;
  outcome: Record<string, unknown>;
  status: string;
  payout: number;
  createdAt: string;
}

export async function getInstantHistoryApi(game: InstantGameId): Promise<InstantHistoryBet[]> {
  const response = await api.get<{ bets: InstantHistoryBet[] }>(`/api/instant/${game}/history`);
  return response.data.bets;
}

export async function playInstantGameApi(
  game: InstantGameId,
  body: Record<string, unknown>,
): Promise<InstantPlayResponse> {
  const response = await api.post<InstantPlayResponse>(`/api/instant/${game}/play`, body);
  return response.data;
}
