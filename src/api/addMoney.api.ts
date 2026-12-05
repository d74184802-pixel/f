import { api } from "@/src/api/axios";
import type {
  AddMoneyHistoryRecord,
  AddMoneyStatus,
} from "@/src/types/add-money.types";

function normalizeStatus(status: string): AddMoneyStatus {
  const value = status.toUpperCase();
  if (value === "APPROVED" || value === "PAYMENT_SUBMITTED" || value === "UNDER_VERIFICATION" || value === "REJECTED" || value === "CANCELLED" || value === "EXPIRED") {
    return value;
  }

  return "PENDING_PAYMENT";
}

function normalizeRecord(record: AddMoneyHistoryRecord): AddMoneyHistoryRecord {
  return {
    ...record,
    status: normalizeStatus(record.status),
  };
}

export const getAddMoneyHistoryApi = async (): Promise<AddMoneyHistoryRecord[]> => {
  const response = await api.get<AddMoneyHistoryRecord[]>("/api/wallet/add-money-history");

  return response.data.map(normalizeRecord);
};
