import { isAxiosError } from "axios";
import { api } from "./axios";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { defaultApiColorsForNumber, normalizeApiColors } from "@/src/utils/adminQueue";
import type {
  AdminPagination,
  AdminUser,
  AdminUserDetailsResponse,
  AdminUserRole,
  ApplyRiskResponse,
  EditResultResponse,
  PublishResultResponse,
  ProtectionModePayload,
  QueueOutcome,
  RiskAnalysis,
  SystemWallet,
  SystemWalletsResponse,
  UpcomingResultsResponse,
  FollowQueueResultResponse,
} from "@/src/types/admin.types";

export type { QueueOutcome, UpcomingResultsResponse, EditResultResponse, PublishResultResponse };

export interface AdminRiskErrorPayload {
  message: string;
  protectionMode?: boolean;
  warning?: string;
  risk?: RiskAnalysis;
}

export function buildQueueList(current: QueueOutcome, nextFive: QueueOutcome[]): QueueOutcome[] {
  return [current, ...nextFive];
}

export function parseAdminRiskError(error: unknown): AdminRiskErrorPayload {
  if (isAxiosError(error)) {
    const data = error.response?.data as AdminRiskErrorPayload | undefined;
    return {
      message: typeof data?.message === "string" ? data.message : getSafeApiErrorMessage(error),
      protectionMode: data?.protectionMode,
      warning: data?.warning,
      risk: data?.risk,
    };
  }

  return { message: getSafeApiErrorMessage(error) };
}

export const getSystemWalletApi = async (): Promise<SystemWalletsResponse> => {
  const response = await api.get<SystemWalletsResponse>("/api/admin/system-wallet");

  return response.data;
};

export const getRiskAnalysisApi = async (): Promise<RiskAnalysis> => {
  const response = await api.get<RiskAnalysis>("/api/admin/risk-analysis");

  return response.data;
};

export const getUpcomingResultsApi = async (): Promise<UpcomingResultsResponse> => {
  const response = await api.get<UpcomingResultsResponse>("/api/admin/upcoming-results");

  return response.data;
};

export const setFollowQueueResultApi = async (
  enabled: boolean,
): Promise<FollowQueueResultResponse> => {
  const response = await api.put<FollowQueueResultResponse>("/api/admin/settings/follow-queue", {
    enabled,
  });

  return response.data;
};

export const applyRiskToQueueApi = async (): Promise<ApplyRiskResponse> => {
  const response = await api.post<ApplyRiskResponse>("/api/admin/risk-analysis/apply");

  return response.data;
};

export const editUpcomingResultApi = async (data: {
  index: number;
  number: number;
  colors?: string[];
  color?: string;
}): Promise<EditResultResponse> => {
  const normalized = normalizeApiColors(data.colors);
  const color =
    data.color ??
    (data.number === 0 || data.number === 5
      ? "VIOLET"
      : normalized[0] ?? defaultApiColorsForNumber(data.number)[0]);

  const response = await api.put<EditResultResponse>("/api/admin/edit-result", {
    index: data.index,
    number: data.number,
    color,
  });

  return response.data;
};

export const publishResultApi = async (): Promise<PublishResultResponse> => {
  const response = await api.post<PublishResultResponse>("/api/admin/publish-result");

  return response.data;
};

export const getAdminUsersApi = async (params?: {
  page?: number;
  limit?: number;
  role?: AdminUserRole;
  search?: string;
}): Promise<{ users: AdminUser[]; pagination: AdminPagination }> => {
  const response = await api.get<{ users: AdminUser[]; pagination: AdminPagination }>("/api/admin/users", {
    params,
  });

  return response.data;
};

export const getAdminUserDetailsApi = async (
  userId: string,
  params?: { page?: number; limit?: number },
): Promise<AdminUserDetailsResponse> => {
  const response = await api.get<AdminUserDetailsResponse>(`/api/admin/users/${userId}`, { params });

  return response.data;
};

export interface AviatorForcedCrashResponse {
  forcedCrash: number | null;
  roundPhase: string | null;
  roundId: string | null;
  message?: string;
}

export const getAviatorForcedCrashApi = async (): Promise<AviatorForcedCrashResponse> => {
  const response = await api.get<AviatorForcedCrashResponse>("/api/admin/aviator/forced-crash");
  return response.data;
};

export const setAviatorForcedCrashApi = async (
  crashPoint: number,
): Promise<AviatorForcedCrashResponse> => {
  const response = await api.put<AviatorForcedCrashResponse>("/api/admin/aviator/forced-crash", {
    crashPoint,
  });
  return response.data;
};

export const clearAviatorForcedCrashApi = async (): Promise<AviatorForcedCrashResponse> => {
  const response = await api.delete<AviatorForcedCrashResponse>("/api/admin/aviator/forced-crash");
  return response.data;
};

export function formatAdminRole(role: AdminUserRole): string {
  switch (role) {
    case "ADMIN":
      return "Admin";
    case "Agent":
      return "Agent";
    case "WITHDRAW_AGENT":
      return "Withdraw Agent";
    default:
      return "User";
  }
}

export function formatQueueColors(colors: string[]): string {
  return colors
    .map((color) => color.charAt(0).toUpperCase() + color.slice(1).toLowerCase())
    .join(" + ");
}

export function queueColorsToUi(color: string): "red" | "green" | "violet" {
  const value = color.toLowerCase();
  if (value === "green" || value === "violet") {
    return value;
  }
  return "red";
}

export type { ProtectionModePayload };
