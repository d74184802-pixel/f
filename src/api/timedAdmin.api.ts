import { api } from "@/src/api/axios";
import type { ApiColor } from "@/src/utils/adminQueue";
import type { TimedColorGame } from "@/src/services/timedColorSync";

export interface TimedOutcomeEvaluation {
  number: number;
  color: ApiColor;
  winningPayout: number;
  winningBetAmount: number;
  losingBetAmount: number;
  roundDelta: number;
  projectedBalance: number;
  affordable: boolean;
}

export interface TimedRoundSnapshot {
  id: string;
  startsAt: string;
  endsAt: string;
  isLocked: boolean;
  phase: "betting" | "locked";
  resultNumber: number | null;
  resultColor: string | null;
  colors: ApiColor[];
  source: "ADMIN_MANUAL" | "QUEUE_PREVIEW" | "AUTO_CALCULATED";
}

export interface TimedPublishedResult {
  id: string;
  resultNumber: number;
  resultColor: string;
  colors: ApiColor[];
  settledAt: string | null;
}

export interface TimedUpcomingSlot {
  id: string;
  slot: number;
  startsAt: string;
  endsAt: string;
  resultNumber: number | null;
  resultColor: string;
  colors: ApiColor[];
  manual: boolean;
}

export interface TimedAuditEntry {
  id: string;
  action: string;
  resource: string;
  userId: string | null;
  role: string | null;
  createdAt: string;
  before: number | boolean | null;
  after: number | boolean | null;
  reason: string;
  scope?: string;
}

export interface TimedAdminDashboard {
  game: TimedColorGame;
  now: number;
  lockSeconds: number;
  durationMs: number;
  followQueueResult: boolean;
  protectionMode: boolean;
  walletBalance: number;
  unsettled: number;
  round: TimedRoundSnapshot;
  lastPublished: TimedPublishedResult | null;
  recentResults: TimedPublishedResult[];
  upcoming: TimedUpcomingSlot[];
  betTotals: {
    RED: number;
    GREEN: number;
    VIOLET: number;
    numbers: number[];
    totalCollected: number;
    totalCount: number;
  };
  outcomes: TimedOutcomeEvaluation[];
  recommendedOutcome: TimedOutcomeEvaluation | null;
  auditHistory: TimedAuditEntry[];
}

export interface TimedCurrentEditResponse {
  ok: boolean;
  safe: boolean;
  warning: string | null;
  remainingBalance?: number;
  round: {
    id: string;
    number: number | null;
    color: string | null;
    colors: ApiColor[];
  };
}

export async function getTimedDashboardApi(
  game: TimedColorGame,
  signal?: AbortSignal
): Promise<TimedAdminDashboard> {
  const { data } = await api.get<TimedAdminDashboard>(
    `/api/admin/timed-results/${game}/dashboard`,
    { signal }
  );
  return data;
}

export async function setTimedCurrentResultApi(
  game: TimedColorGame,
  payload: {
    roundId: string;
    number: number | null;
    color?: ApiColor;
    expected?: number | null;
    reason: string;
  }
): Promise<TimedCurrentEditResponse> {
  const { data } = await api.put<TimedCurrentEditResponse>(
    `/api/admin/timed-results/${game}/current`,
    payload
  );
  return data;
}

export async function setTimedQueueResultApi(
  game: TimedColorGame,
  payload: {
    id: string;
    number: number | null;
    color?: ApiColor;
    expected?: number | null;
    reason: string;
  }
): Promise<{ ok: boolean; id: string; number: number | null; color: string | null }> {
  const { data } = await api.put<{
    ok: boolean;
    id: string;
    number: number | null;
    color: string | null;
  }>(`/api/admin/timed-results/${game}/queue`, payload);
  return data;
}

export async function setTimedFollowQueueApi(
  game: TimedColorGame,
  enabled: boolean,
  reason?: string
): Promise<{
  game: TimedColorGame;
  followQueueResult: boolean;
  message: string;
}> {
  const { data } = await api.put<{
    game: TimedColorGame;
    followQueueResult: boolean;
    message: string;
  }>(`/api/admin/timed-results/${game}/follow-queue`, { enabled, reason });
  return data;
}
