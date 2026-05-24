import { api } from "./axios";
import { formatAdminRole } from "./admin.api";
import type { AdminUserRole } from "@/src/types/admin.types";

export interface BetPlacementAnalytics {
  RED: number;
  GREEN: number;
  VIOLET: number;
  numbers: number[];
  totalBetAmount: number;
  totalBets: number;
}

export interface CurrentRoundBetsResponse {
  roundId: string;
  roundNumber: number;
  timer: number;
  placements: BetPlacementAnalytics;
  pendingPlacements: BetPlacementAnalytics;
}

export interface BalanceByRole {
  role: string;
  userCount: number;
  totalBalance: number;
}

export interface SystemBalanceResponse {
  systemBalance: number;
  totalUsers: number;
  balancesByRole: BalanceByRole[];
  currentRound: {
    roundId: string;
    roundNumber: number;
    timer: number;
    totalBetAmount: number;
    totalBets: number;
  };
}

function normalizePlacements(raw: Partial<BetPlacementAnalytics>): BetPlacementAnalytics {
  return {
    RED: raw.RED ?? 0,
    GREEN: raw.GREEN ?? 0,
    VIOLET: raw.VIOLET ?? 0,
    numbers: Array.from({ length: 10 }, (_, index) => raw.numbers?.[index] ?? 0),
    totalBetAmount: raw.totalBetAmount ?? 0,
    totalBets: raw.totalBets ?? 0,
  };
}

export const getCurrentRoundBetsApi = async (): Promise<CurrentRoundBetsResponse> => {
  const response = await api.get<CurrentRoundBetsResponse>("/api/analytics/current-round-bets");

  return {
    ...response.data,
    placements: normalizePlacements(response.data.placements),
    pendingPlacements: normalizePlacements(response.data.pendingPlacements),
  };
};

export const getSystemBalanceApi = async (): Promise<SystemBalanceResponse> => {
  const response = await api.get<SystemBalanceResponse>("/api/analytics/system-balance");

  return response.data;
};

export function formatAnalyticsRole(role: string): string {
  return formatAdminRole(role as AdminUserRole);
}
