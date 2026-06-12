import { api } from "./axios";
import type { WithdrawalHistoryRecord } from "@/src/types/walletHistory.types";
import type {
  CreateWithdrawalPayload,
  TransactionStatus,
  TransactionType,
  WalletTransaction,
  WithdrawAgent,
  WithdrawalPlayRequirements,
  WithdrawalRequest,
} from "@/src/types/wallet.types";
import { normalizeWalletRequestStatus } from "@/src/lib/wallet/mapWalletHistory";

export interface WalletTransactionsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

type RawWalletTransaction = {
  id: string;
  type: string;
  title: string;
  amount: number;
  status: string;
  createdAt: string;
  reference: string;
};

function normalizeTransactionType(type: string): TransactionType {
  switch (type) {
    case "deposit":
    case "withdrawal":
    case "bet":
    case "win":
    case "bonus":
      return type;
    default:
      return "deposit";
  }
}

function normalizeTransactionStatus(status: string): TransactionStatus {
  const normalized = normalizeWalletRequestStatus(status);

  if (normalized === "PENDING") {
    return "pending";
  }

  if (normalized === "REJECTED" || normalized === "EXPIRED") {
    return "failed";
  }

  return "completed";
}

function normalizeTransaction(raw: RawWalletTransaction): WalletTransaction {
  return {
    id: raw.id,
    type: normalizeTransactionType(raw.type),
    title: raw.title,
    amount: raw.amount,
    status: normalizeTransactionStatus(raw.status),
    createdAt: raw.createdAt,
    reference: raw.reference,
  };
}

export const getWithdrawalHistoryApi = async (): Promise<WithdrawalHistoryRecord[]> => {
  const response = await api.get<WithdrawalHistoryRecord[]>("/api/wallet/withdrawal-history");

  return response.data.map((record) => ({
    ...record,
    status: normalizeWalletRequestStatus(record.status),
  }));
};

export const getWalletTransactionsApi = async (params?: {
  page?: number;
  limit?: number;
}): Promise<{ transactions: WalletTransaction[]; pagination: WalletTransactionsPagination }> => {
  const response = await api.get<{
    transactions: RawWalletTransaction[];
    pagination: WalletTransactionsPagination;
  }>("/api/wallet/transactions", { params });

  return {
    transactions: response.data.transactions.map(normalizeTransaction),
    pagination: response.data.pagination,
  };
};

export const getWithdrawAgentsApi = async (): Promise<{
  agents: WithdrawAgent[];
  withdrawalRequirements: WithdrawalPlayRequirements;
}> => {
  const response = await api.get<
    | WithdrawAgent[]
    | { agents: WithdrawAgent[]; withdrawalRequirements: WithdrawalPlayRequirements }
  >("/api/wallet/withdraw-agents");

  if (Array.isArray(response.data)) {
    return {
      agents: response.data,
      withdrawalRequirements: {
        minPlayAmount: 100,
        totalPlayed: 0,
        isEligible: false,
      },
    };
  }

  return response.data;
};

export const createWithdrawalApi = async (
  payload: CreateWithdrawalPayload,
): Promise<{ message: string; withdrawal: WithdrawalRequest }> => {
  const response = await api.post<{ message: string; withdrawal: WithdrawalRequest }>(
    "/api/wallet/withdraw",
    payload,
  );

  return response.data;
};

export const getWithdrawAgentRequestsApi = async (): Promise<{ requests: WithdrawalRequest[] }> => {
  const response = await api.get<{ requests: WithdrawalRequest[] }>("/api/withdraw-agent/requests");

  return response.data;
};

export const approveWithdrawAgentRequestApi = async (
  requestId: string,
): Promise<{ message: string; withdrawal: WithdrawalRequest }> => {
  const response = await api.put<{ message: string; withdrawal: WithdrawalRequest }>(
    `/api/withdraw-agent/requests/${requestId}/approve`,
  );

  return response.data;
};

export const rejectWithdrawAgentRequestApi = async (
  requestId: string,
  reason: string,
): Promise<{ message: string; withdrawal: WithdrawalRequest }> => {
  const response = await api.put<{ message: string; withdrawal: WithdrawalRequest }>(
    `/api/withdraw-agent/requests/${requestId}/reject`,
    { reason },
  );

  return response.data;
};
