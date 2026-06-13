import { isAxiosError } from "axios";
import { api } from "./axios";
import type {
  AviatorBet,
  AviatorCrashHistoryItem,
  AviatorGameState,
  AviatorRound,
  CashOutAviatorPayload,
  PlaceAviatorBetPayload,
} from "@/src/types/aviator.types";
import { mergeCrashHistory } from "@/src/utils/aviatorHistory";

type RawAviatorPhase = string;

interface RawAviatorRound {
  id?: string;
  roundId?: string;
  roundNumber?: number;
  phase?: RawAviatorPhase;
  bettingEndsAt?: string;
  flyingStartedAt?: string;
  crashedAt?: string;
  crashPoint?: number;
  currentMultiplier?: number;
  serverTime?: string;
}

interface RawAviatorBet {
  id?: string;
  _id?: string;
  roundId: string;
  slot: number;
  amount: number;
  autoCashOut?: number | null;
  status?: string;
  cashOutMultiplier?: number | null;
  payout?: number;
  winAmount?: number;
  placedAt?: string;
  createdAt?: string;
}

interface RawAviatorStateResponse {
  round?: RawAviatorRound | null;
  myBets?: RawAviatorBet[];
  recentCrashes?: AviatorCrashHistoryItem[];
  liveCashouts?: AviatorGameState["liveCashouts"];
  updatedBalance?: number;
  balance?: number;
  paused?: boolean;
  message?: string;
}

function normalizePhase(phase: string | undefined): AviatorRound["phase"] {
  const value = (phase ?? "betting").toLowerCase();
  if (value === "flying" || value === "crashed" || value === "cooldown") {
    return value;
  }
  return "betting";
}

/** Backend hides crashPoint until phase is crashed — never trust early values from the wire. */
export function sanitizeAviatorRound(round: AviatorRound): AviatorRound {
  if (round.phase === "crashed") {
    return round;
  }
  const { crashPoint: _hidden, ...rest } = round;
  return rest;
}

function normalizeRound(raw: RawAviatorRound | null | undefined): AviatorRound | null {
  if (!raw) return null;
  const id = raw.id ?? raw.roundId;
  if (!id || !raw.bettingEndsAt) return null;

  return sanitizeAviatorRound({
    id,
    roundNumber: raw.roundNumber,
    phase: normalizePhase(raw.phase),
    bettingEndsAt: raw.bettingEndsAt,
    flyingStartedAt: raw.flyingStartedAt,
    crashedAt: raw.crashedAt,
    crashPoint: raw.crashPoint,
    currentMultiplier: raw.currentMultiplier,
    serverTime: raw.serverTime,
  });
}

function normalizeBetStatus(status: string | undefined): AviatorBet["status"] {
  const value = (status ?? "pending").toLowerCase();
  if (value === "active" || value === "cashed_out" || value === "lost" || value === "cancelled") {
    return value;
  }
  if (value === "win" || value === "won") {
    return "cashed_out";
  }
  if (value === "loss" || value === "lost") {
    return "lost";
  }
  return "pending";
}

function normalizeBet(raw: RawAviatorBet): AviatorBet {
  const slot = raw.slot === 2 ? 2 : 1;
  return {
    id: raw.id ?? raw._id ?? `aviator_bet_${Date.now()}`,
    roundId: raw.roundId,
    slot,
    amount: raw.amount,
    autoCashOut: raw.autoCashOut ?? null,
    status: normalizeBetStatus(raw.status),
    cashOutMultiplier: raw.cashOutMultiplier ?? null,
    payout: raw.payout ?? raw.winAmount ?? 0,
    placedAt: raw.placedAt ?? raw.createdAt ?? new Date().toISOString(),
  };
}

function extractBalance(data: RawAviatorStateResponse & { updatedBalance?: number; balance?: number }): number | null {
  if (typeof data.updatedBalance === "number") return data.updatedBalance;
  if (typeof data.balance === "number") return data.balance;
  return null;
}

export function normalizeAviatorState(raw: RawAviatorStateResponse): AviatorGameState {
  return {
    round: normalizeRound(raw.round),
    myBets: (raw.myBets ?? []).map(normalizeBet),
    recentCrashes: mergeCrashHistory(raw.recentCrashes ?? []),
    liveCashouts: raw.liveCashouts ?? [],
    updatedBalance: extractBalance(raw) ?? undefined,
    paused: raw.paused === true,
  };
}

function getAviatorErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) return "";
  return String((error.response?.data as { message?: string })?.message ?? "");
}

/** Missing Aviator / unreachable module → client demo. Maintenance pause must not enable demo. */
export function isAviatorApiUnavailable(error: unknown): boolean {
  if (!isAxiosError(error)) return false;
  const status = error.response?.status;
  if (status === 404 || status === 501 || status === 502) return true;

  if (status === 503) {
    const message = getAviatorErrorMessage(error).toLowerCase();
    return (
      message.includes("tables missing") ||
      message.includes("db push") ||
      message.includes("migrate") ||
      message.includes("not available")
    );
  }

  if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
    return true;
  }

  return false;
}

export function isAviatorPlayerForbiddenError(error: unknown): boolean {
  if (!isAxiosError(error)) return false;
  if (error.response?.status !== 403) return false;
  const data = error.response.data as { code?: string; message?: string };
  if (data?.code === "PLAYER_ONLY") return true;
  const message = getAviatorErrorMessage(error).toLowerCase();
  return message.includes("player") || message.includes("only user");
}

/** Local demo only when Aviator is missing or unreachable — not for 403 role errors. */
export function isAviatorDemoFallbackError(error: unknown): boolean {
  return isAviatorApiUnavailable(error);
}

export function isAviatorPausedError(error: unknown): boolean {
  if (!isAxiosError(error)) return false;
  if (isAviatorDemoFallbackError(error)) {
    return false;
  }
  const status = error.response?.status;
  const message = getAviatorErrorMessage(error).toLowerCase();
  return status === 503 || message.includes("paused") || message.includes("unavailable");
}

/** User-facing copy when Aviator API/history is unreachable (not dev CLI hints). */
export function getAviatorUnavailableUserMessage(error: unknown): string {
  if (isAviatorPausedError(error)) {
    return "Aviator is temporarily paused for maintenance. Please try again later.";
  }

  if (isAxiosError(error) && (error.code === "ERR_NETWORK" || error.message === "Network Error")) {
    return "Could not reach the server. Check your connection and try again.";
  }

  const backend = getAviatorErrorMessage(error);
  const lower = backend.toLowerCase();

  if (
    lower.includes("tables missing") ||
    lower.includes("db push") ||
    lower.includes("migrate") ||
    lower.includes("not available")
  ) {
    return "Aviator is not enabled on this server yet. Contact support if this continues.";
  }

  if (backend) {
    return backend;
  }

  return "Aviator history is not available right now.";
}

export function normalizeAviatorBet(raw: RawAviatorBet): AviatorBet {
  return normalizeBet(raw);
}

export async function getAviatorStateApi(): Promise<AviatorGameState> {
  const response = await api.get<RawAviatorStateResponse>("/api/aviator/state");
  return normalizeAviatorState(response.data);
}

export async function placeAviatorBetApi(
  payload: PlaceAviatorBetPayload,
): Promise<{ bet: AviatorBet; balance: number | null }> {
  const response = await api.post<RawAviatorStateResponse & { bet?: RawAviatorBet }>("/api/aviator/bet", payload);
  const bet = response.data.bet ? normalizeBet(response.data.bet) : null;
  if (!bet) {
    throw new Error("Bet placement failed");
  }
  return { bet, balance: extractBalance(response.data) };
}

export async function cashOutAviatorBetApi(
  payload: CashOutAviatorPayload,
): Promise<{ bet: AviatorBet; balance: number | null; multiplier: number }> {
  const response = await api.post<
    RawAviatorStateResponse & { bet?: RawAviatorBet; multiplier?: number; cashOutMultiplier?: number }
  >("/api/aviator/cashout", payload);
  const bet = response.data.bet ? normalizeBet(response.data.bet) : null;
  if (!bet) {
    throw new Error("Cash out failed");
  }
  const multiplier = response.data.multiplier ?? response.data.cashOutMultiplier ?? bet.cashOutMultiplier ?? 1;
  return { bet, balance: extractBalance(response.data), multiplier };
}

export type AviatorHistoryStatusFilter = "" | "WIN" | "LOSS" | "PENDING";

export interface AviatorHistoryPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function getAviatorHistoryApi(params?: {
  page?: number;
  limit?: number;
  status?: AviatorHistoryStatusFilter;
}): Promise<{
  game: "aviator";
  crashes: AviatorCrashHistoryItem[];
  bets: AviatorBet[];
  pagination: AviatorHistoryPagination;
}> {
  const response = await api.get<{
    game?: string;
    crashes?: AviatorCrashHistoryItem[];
    bets?: RawAviatorBet[];
    pagination?: AviatorHistoryPagination;
  }>("/api/aviator/history", {
    params: {
      ...params,
      ...(params?.status ? { status: params.status } : {}),
    },
  });

  const pagination = response.data.pagination ?? {
    page: params?.page ?? 1,
    limit: params?.limit ?? 20,
    total: response.data.bets?.length ?? 0,
    totalPages: 1,
  };

  return {
    game: "aviator",
    crashes: response.data.crashes ?? [],
    bets: (response.data.bets ?? []).map(normalizeBet),
    pagination,
  };
}
