import { api } from "./axios";
import type { ColorChoice, GameResult, GameRound, NumberChoice } from "@/src/types/game.types";

interface ResultHistoryItem {
  id: string;
  roundId?: string;
  round?: {
    id?: string;
  };
  roundNumber: number | string;
  resultNumber: number;
  resultColor: string;
  colors: string[];
  createdAt: string;
}

interface ResultHistoryResponse {
  history: ResultHistoryItem[];
}

function normalizeColor(color: string): ColorChoice {
  const value = color.toLowerCase();

  if (value === "green" || value === "violet") {
    return value;
  }

  return "red";
}

function normalizeResult(item: ResultHistoryItem): GameResult {
  const colors = item.colors.map(normalizeColor);
  const color = normalizeColor(item.resultColor);
  const roundNumber = typeof item.roundNumber === "number" ? item.roundNumber : Number(item.roundNumber);
  const roundId = item.roundId ?? item.id;

  return {
    roundId,
    roundNumber: Number.isFinite(roundNumber) ? roundNumber : undefined,
    number: item.resultNumber as NumberChoice,
    colors: colors.length > 0 ? colors : [color],
    color,
    settledAt: item.createdAt,
  };
}

interface CurrentRoundResponse {
  id: string;
  roundId?: string;
  roundNumber?: number;
  startsAt: string;
  endsAt: string;
  phase: GameRound["phase"];
  timer?: number;
}

export function normalizeGameRound(payload: CurrentRoundResponse): GameRound {
  const roundId = payload.roundId ?? payload.id;

  return {
    id: roundId,
    roundNumber: payload.roundNumber,
    startsAt: payload.startsAt,
    endsAt: payload.endsAt,
    phase: payload.phase,
  };
}

export const getCurrentRoundApi = async (): Promise<GameRound> => {
  const response = await api.get<CurrentRoundResponse>("/api/results/current-round");

  return normalizeGameRound(response.data);
};

export const getResultsHistoryApi = async (limit?: number): Promise<GameResult[]> => {
  const response = await api.get<ResultHistoryResponse>("/api/results/history", {
    params: limit ? { limit } : undefined,
  });

  return response.data.history.map(normalizeResult);
};
