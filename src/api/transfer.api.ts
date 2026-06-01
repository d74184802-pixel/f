import { api } from "./axios";
import type {
  TransferAccessResponse,
  TransferAccessRule,
  TransferPagination,
  TransferRecord,
  TransferRole,
  TransferRulesResponse,
  TransferUser,
} from "@/src/types/transfer.types";

export const getTransferAccessApi = async (): Promise<TransferAccessResponse> => {
  const response = await api.get<TransferAccessResponse>("/api/transfers/access");

  return response.data;
};

export const getTransferUsersApi = async (): Promise<{
  users: TransferUser[];
  allowedPairs: TransferAccessResponse["allowedPairs"];
}> => {
  const response = await api.get<{
    users: TransferUser[];
    allowedPairs: TransferAccessResponse["allowedPairs"];
  }>("/api/transfers/users");

  return response.data;
};

export const lookupTransferRecipientApi = async (
  userId: string,
): Promise<{ user: TransferUser }> => {
  const response = await api.get<{ user: TransferUser }>(
    `/api/transfers/recipient/${encodeURIComponent(userId.trim())}`,
  );

  return response.data;
};

export const createTransferApi = async (data: {
  fromUserId: string;
  toUserId: string;
  amount: number;
  note?: string;
}): Promise<{
  message: string;
  transfer: TransferRecord;
  fromUser: TransferUser;
  toUser: TransferUser;
}> => {
  const response = await api.post("/api/transfers", data);

  return response.data;
};

export const getTransferHistoryApi = async (params?: {
  page?: number;
  limit?: number;
}): Promise<{ transfers: TransferRecord[]; pagination: TransferPagination }> => {
  const response = await api.get<{ transfers: TransferRecord[]; pagination: TransferPagination }>(
    "/api/transfers",
    { params },
  );

  return response.data;
};

export const getAdminTransferRulesApi = async (): Promise<TransferRulesResponse> => {
  const response = await api.get<TransferRulesResponse>("/api/admin/transfer-rules");

  return response.data;
};

export const updateAdminTransferRulesApi = async (rules: TransferAccessRule[]): Promise<{
  message: string;
  rules: TransferAccessRule[];
}> => {
  const response = await api.put<{ message: string; rules: TransferAccessRule[] }>(
    "/api/admin/transfer-rules",
    { rules },
  );

  return response.data;
};

export function formatTransferRole(role: TransferRole): string {
  if (role === "Agent") {
    return "Agent";
  }
  if (role === "ADMIN") {
    return "Admin";
  }
  return "User";
}

export function rulesFromMatrix(
  matrix: TransferRulesResponse["matrix"],
): Omit<TransferAccessRule, "id">[] {
  return matrix.flatMap((group) =>
    group.combinations.map((combo) => ({
      performerRole: group.performerRole,
      fromRole: combo.fromRole,
      toRole: combo.toRole,
      allowed: combo.allowed,
    })),
  );
}
