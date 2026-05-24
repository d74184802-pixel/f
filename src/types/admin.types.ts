import type { Bet, ColorChoice, GameResult, NumberChoice } from "@/src/types/game.types";

export type AdminBetKind = "color" | "number";

export interface LiveBetRow {
  id: string;
  roundId: string;
  userId: string;
  userName: string;
  betType: AdminBetKind;
  selectionLabel: string;
  color: ColorChoice | null;
  number: NumberChoice | null;
  amount: number;
  placedAt: string;
  isAdminBet: boolean;
}

export interface PublishedResultPayload {
  result: GameResult;
}

export interface BetPlacedPayload {
  row: LiveBetRow;
  bet: Bet;
}

export interface RecommendedOutcome {
  number: NumberChoice;
  totalPayout: number;
  projectedBalance: number;
  colors: ColorChoice[];
}

export type ColorTotals = Record<ColorChoice, number>;

export type NumberTotals = Record<NumberChoice, number>;

export interface QueueOutcome {
  number: number;
  colors: string[];
}

export interface UpcomingResultsResponse {
  current: QueueOutcome;
  nextFive: QueueOutcome[];
}

export interface EditResultResponse {
  message: string;
  queue: QueueOutcome[];
}

export interface PublishResultResponse {
  message: string;
  result: QueueOutcome;
  queue: QueueOutcome[];
}

export type AdminUserRole = "USER" | "ADMIN" | "Agent" | "WITHDRAW_AGENT";

export interface AdminUserStats {
  bets: number;
  withdrawalRequests: number;
  assignedWithdrawals: number;
  transfersSent?: number;
  transfersReceived?: number;
}

export interface AdminUser {
  id: string;
  name: string;
  phone: string;
  balance: number;
  availableBalance: number;
  role: AdminUserRole;
  createdAt: string;
  stats: AdminUserStats;
}

export interface AdminPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminUserDetailsResponse {
  user: AdminUser;
  bets: Array<{
    id: string;
    amount: number;
    status: string;
    winAmount: number;
    createdAt: string;
    betType: string;
    color: string | null;
    number: number | null;
  }>;
  betsPagination: AdminPagination;
  withdrawalRequests: unknown[];
  assignedWithdrawals?: unknown[];
}
