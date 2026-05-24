import { api } from "./axios";
import type {
  AdminPagination,
  AdminUser,
  AdminUserDetailsResponse,
  AdminUserRole,
  EditResultResponse,
  PublishResultResponse,
  QueueOutcome,
  UpcomingResultsResponse,
} from "@/src/types/admin.types";

export type { QueueOutcome, UpcomingResultsResponse, EditResultResponse, PublishResultResponse };

export function buildQueueList(current: QueueOutcome, nextFive: QueueOutcome[]): QueueOutcome[] {
  return [current, ...nextFive];
}

export const getUpcomingResultsApi = async (): Promise<UpcomingResultsResponse> => {
  const response = await api.get<UpcomingResultsResponse>("/api/admin/upcoming-results");

  return response.data;
};

export const editUpcomingResultApi = async (data: {
  index: number;
  number: number;
  colors?: string[];
}): Promise<EditResultResponse> => {
  const response = await api.put<EditResultResponse>("/api/admin/edit-result", data);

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
