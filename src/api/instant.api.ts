import { api } from "./axios";
import type { InstantGameId, InstantPlayResponse } from "@/src/types/instant.types";

export async function playInstantGameApi(
  game: InstantGameId,
  body: Record<string, unknown>,
): Promise<InstantPlayResponse> {
  const response = await api.post<InstantPlayResponse>(`/api/instant/${game}/play`, body);
  return response.data;
}
