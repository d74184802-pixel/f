import { api } from "./axios";
import { ENV } from "@/src/config/env";
import type { Bet, ColorChoice, NumberChoice } from "@/src/types/game.types";
import type { RoundOrderBet } from "@/src/types/roundOrder.types";

type PlaceBetRequest =
  | {
      userId: string;
      type: "COLOR";
      color: string;
      amount: number;
      roundId: string;
    }
  | {
      userId: string;
      type: "NUMBER";
      number: number;
      amount: number;
      roundId: string;
    };

type RawBetResponse = Partial<{
  bet: RawBet;
  balance: number;
  updatedBalance: number;
  user: { balance?: number };
  message: string;
}> &
  RawBet;

function extractBalance(data: RawBetResponse): number | null {
  if (typeof data.balance === "number") {
    return data.balance;
  }
  if (typeof data.updatedBalance === "number") {
    return data.updatedBalance;
  }
  if (data.user && typeof data.user.balance === "number") {
    return data.user.balance;
  }

  return null;
}

export interface PlaceBetApiResponse {
  message?: string;
  balance: number | null;
  bet: Bet;
}

export type ApiBetStatus = "WIN" | "LOSS" | "PENDING";
export type ApiBetType = "COLOR" | "NUMBER";

export interface BetHistoryPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserBetHistoryParams {
  page?: number;
  limit?: number;
  type?: ApiBetType;
  status?: ApiBetStatus;
  from?: string;
  to?: string;
  sortBy?: "createdAt" | "amount" | "winAmount";
  order?: "asc" | "desc";
}

export interface AdminBetHistoryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ApiBetStatus;
  type?: ApiBetType;
  userId?: string;
  phone?: string;
  roundId?: string;
  sortBy?: "createdAt" | "amount" | "winAmount" | "roundId";
  order?: "asc" | "desc";
}

export interface AdminBetRecord extends Bet {
  userId: string;
  betType: ApiBetType;
  userName?: string;
  userPhone?: string;
}

interface RawHistoryBet {
  id: string;
  userId: string;
  type: ApiBetType;
  color: string | null;
  number: number | null;
  amount: number;
  roundId: string;
  status: string | null;
  winAmount: number | null;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    phone: string;
  };
}

interface RawBet {
  id: string;
  _id: string;
  roundId: string;
  roundNumber: string | number;
  color: string | null;
  number: number | null;
  amount: number;
  placedAt: string;
  createdAt: string;
  status: string;
  payout?: number;
  winAmount?: number;
}

function normalizeColor(color: string | null | undefined): ColorChoice | null {
  const value = color?.toLowerCase();

  if (value === "red" || value === "green" || value === "violet") {
    return value;
  }

  return null;
}

function normalizeHistoryStatus(status: string | null | undefined): Bet["status"] {
  const value = status?.toUpperCase();
  if (value === "WIN" || value === "WON") {
    return "won";
  }
  if (value === "LOSS" || value === "LOST") {
    return "lost";
  }
  return "pending";
}

function normalizeHistoryBet(raw: RawHistoryBet): Bet {
  return {
    id: raw.id,
    roundId: raw.roundId,
    color: normalizeColor(raw.color),
    number: raw.number !== null && raw.number !== undefined ? (raw.number as NumberChoice) : null,
    amount: raw.amount,
    placedAt: raw.createdAt,
    status: normalizeHistoryStatus(raw.status),
    payout: raw.winAmount ?? 0,
  };
}

function normalizeAdminBet(raw: RawHistoryBet): AdminBetRecord {
  return {
    ...normalizeHistoryBet(raw),
    userId: raw.userId,
    betType: raw.type,
    userName: raw.user?.name,
    userPhone: raw.user?.phone,
  };
}

function normalizeBet(rawResponse: RawBetResponse, fallback: PlaceBetRequest): Bet {
  const raw = rawResponse.bet ?? rawResponse;
  const color = fallback.type === "COLOR" ? normalizeColor(raw.color ?? fallback.color) : null;
  const number = fallback.type === "NUMBER" ? ((raw.number ?? fallback.number) as NumberChoice) : null;
  const status = raw.status?.toLowerCase();

  return {
    id: raw.id ?? raw._id ?? `bet_${Date.now()}`,
    roundId: raw.roundId ?? String(raw.roundNumber ?? fallback.roundId),
    color,
    number,
    amount: raw.amount ?? fallback.amount,
    placedAt: raw.placedAt ?? raw.createdAt ?? new Date().toISOString(),
    status: normalizeHistoryStatus(raw.status),
    payout: raw.payout ?? raw.winAmount ?? 0,
  };
}

export const getUserBetHistoryApi = async (
  params: UserBetHistoryParams = {},
): Promise<{ bets: Bet[]; pagination: BetHistoryPagination }> => {
  const response = await api.get<{ bets: RawHistoryBet[]; pagination: BetHistoryPagination }>("/api/bets/history", {
    params,
  });

  return {
    bets: response.data.bets.map(normalizeHistoryBet),
    pagination: response.data.pagination,
  };
};

export const getAdminBetHistoryApi = async (
  params: AdminBetHistoryParams = {},
): Promise<{ bets: AdminBetRecord[]; pagination: BetHistoryPagination }> => {
  const response = await api.get<{ bets: RawHistoryBet[]; pagination: BetHistoryPagination }>("/api/admin/bets", {
    params,
  });

  return {
    bets: response.data.bets.map(normalizeAdminBet),
    pagination: response.data.pagination,
  };
};

export const getRoundBetsApi = async (roundId: string): Promise<RoundOrderBet[]> => {
  const response = await api.get<{ roundId: string; bets: RoundOrderBet[] }>(
    `/api/bets/round/${encodeURIComponent(roundId)}`,
  );

  return response.data.bets ?? [];
};

export const placeBetApi = async (data: {
  userId: string;
  type: "COLOR" | "NUMBER";
  color?: string;
  number?: number;
  amount: number;
  roundId: string;
}): Promise<PlaceBetApiResponse> => {
  const payload: PlaceBetRequest =
    data.type === "COLOR"
      ? {
          userId: data.userId,
          type: "COLOR",
          color: data.color?.toUpperCase() ?? "",
          amount: data.amount,
          roundId: data.roundId,
        }
      : {
          userId: data.userId,
          type: "NUMBER",
          number: data.number ?? 0,
          amount: data.amount,
          roundId: data.roundId,
        };

  const response = await api.post<RawBetResponse>(ENV.PLACE_BET_PATH, payload);
  const balance = extractBalance(response.data);

  return {
    message: response.data.message,
    balance,
    bet: normalizeBet(response.data, payload),
  };
};
