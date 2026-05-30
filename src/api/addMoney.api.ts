import { api } from "@/src/api/axios";
import type {
  AddMoneyHistoryRecord,
  AddMoneyRequestPayload,
  AddMoneyRequestResponse,
  AddMoneyStatus,
} from "@/src/types/add-money.types";

function normalizeStatus(status: string): AddMoneyStatus {
  const value = status.toUpperCase();
  if (value === "CONFIRMED" || value === "REJECTED" || value === "EXPIRED") {
    return value;
  }

  return "PENDING";
}

function normalizeRecord(record: AddMoneyHistoryRecord): AddMoneyHistoryRecord {
  return {
    ...record,
    status: normalizeStatus(record.status),
  };
}

export const createAddMoneyRequestApi = async (
  payload: AddMoneyRequestPayload,
): Promise<AddMoneyRequestResponse> => {
  const response = await api.post<AddMoneyRequestResponse>("/api/wallet/add-money-request", payload);

  return response.data;
};

export const getAddMoneyHistoryApi = async (): Promise<AddMoneyHistoryRecord[]> => {
  const response = await api.get<AddMoneyHistoryRecord[]>("/api/wallet/add-money-history");

  return response.data.map(normalizeRecord);
};
