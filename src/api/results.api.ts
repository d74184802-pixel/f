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
  resultColor?: string;
  color?: string;
  result?: string;
  colors?: string[];
  createdAt: string;
}

export interface ResultsHistoryPagination {
  limit: number;
  offset: number;
  count: number;
  total: number;
  hasMore: boolean;
  maxTotal: number;
}

interface ResultHistoryResponse {
  history: ResultHistoryItem[];
  pagination?: ResultsHistoryPagination;
}

export interface ResultsHistoryPage {
  items: GameResult[];
  pagination: ResultsHistoryPagination;
}

export const RESULTS_PAGE_SIZE = 20;
export const RESULTS_MAX_TOTAL = 100;

function normalizeColor(color: string | undefined | null): ColorChoice {
  const value = (color ?? "red").toLowerCase();

  if (value === "green" || value === "violet") {
    return value;
  }

  return "red";
}

function normalizeResult(item: ResultHistoryItem): GameResult {
  const color = normalizeColor(item.color ?? item.result ?? item.resultColor);
  const colors =
    item.colors && item.colors.length > 0
      ? item.colors.map(normalizeColor)
      : [color];
  const roundNumber = typeof item.roundNumber === "number" ? item.roundNumber : Number(item.roundNumber);
  const roundId = item.roundId ?? item.id;

  return {
    roundId,
    roundNumber: Number.isFinite(roundNumber) ? roundNumber : undefined,
    number: item.resultNumber as NumberChoice,
    colors,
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
    timer: payload.timer,
  };
}

export const getCurrentRoundApi = async (): Promise<GameRound> => {
  const response = await api.get<CurrentRoundResponse>("/api/results/current-round");

  return normalizeGameRound(response.data);
};

export const getResultsHistoryApi = async (params?: {
  limit?: number;
  offset?: number;
}): Promise<ResultsHistoryPage> => {
  const limit = params?.limit ?? RESULTS_PAGE_SIZE;
  const offset = params?.offset ?? 0;

  const response = await api.get<ResultHistoryResponse>("/api/results/history", {
    params: { limit, offset },
  });

  const pagination = response.data.pagination ?? {
    limit,
    offset,
    count: response.data.history.length,
    total: response.data.history.length,
    hasMore: false,
    maxTotal: RESULTS_MAX_TOTAL,
  };

  return {
    items: response.data.history.map(normalizeResult),
    pagination,
  };
};

/** @deprecated Use getResultsHistoryApi({ limit }) and read `.items` */
export const getResultsHistoryListApi = async (limit?: number): Promise<GameResult[]> => {
  const page = await getResultsHistoryApi({ limit, offset: 0 });
  return page.items;
};
