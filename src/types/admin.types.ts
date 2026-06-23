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
  patternPosition?: number;
  patternColor?: string;
  overridden?: boolean;
  overrideReason?: string | null;
}

export interface OutcomeRisk extends QueueOutcome {
  winningPayout: number;
  losingBets: number;
  remainingBalance: number;
  safe: boolean;
}

export interface RiskBetTotals {
  RED: number;
  GREEN: number;
  VIOLET: number;
  numbers: number[];
}

export interface RiskAnalysis {
  roundId: string;
  systemBalance: number;
  totalCollectedBets: number;
  betTotals: RiskBetTotals;
  safeOutcomes: OutcomeRisk[];
  unsafeOutcomes: OutcomeRisk[];
  recommendedOutcome: OutcomeRisk | null;
  protectionMode: boolean;
  outcomes: OutcomeRisk[];
}

export interface SystemWallet {
  id: string;
  balance: number;
  updatedAt: string;
  game?: string;
  label?: string;
}

export interface SystemWalletsResponse extends SystemWallet {
  wallets: SystemWallet[];
}

export interface UpcomingResultsResponse {
  current: QueueOutcome;
  nextFive: QueueOutcome[];
  risk?: RiskAnalysis;
  protectionMode?: boolean;
  followQueueResult?: boolean;
}

export interface FollowQueueResultResponse {
  message: string;
  followQueueResult: boolean;
}

export interface EditResultResponse {
  message: string;
  queue: QueueOutcome[];
  risk?: OutcomeRisk;
  safe?: boolean;
  warning?: string | null;
}

export interface PublishResultResponse {
  message: string;
  result: QueueOutcome;
  queue?: QueueOutcome[];
  systemWalletBalance?: number;
  protectionMode?: boolean;
  warning?: string;
  risk?: RiskAnalysis | OutcomeRisk;
}

export interface ApplyRiskResponse {
  message: string;
  current: QueueOutcome;
  risk?: OutcomeRisk;
}

export interface ProtectionModePayload {
  message?: string;
  protectionMode: boolean;
  risk?: RiskAnalysis;
}

export type AdminUserRole = "USER" | "ADMIN" | "Agent" | "WITHDRAW_AGENT";

export interface AdminUserStats {
  bets: number;
  withdrawalRequests: number;
  assignedWithdrawals: number;
  referrals: number;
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
