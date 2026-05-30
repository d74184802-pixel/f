export type AddMoneyStatus = "PENDING" | "CONFIRMED" | "REJECTED" | "EXPIRED";

export interface AddMoneyAgent {
  id: string;
  name: string;
  upiId: string;
  /** Admin-enabled; agent account can accept payments when true. */
  isActive: boolean;
  /** Logged in and connected; shown as Active on user screens when true. */
  isOnline: boolean;
}

export interface AddMoneyRequestPayload {
  amount: number;
  agentId: string;
  transactionId: string;
  screenshotUrl?: string;
}

export interface AddMoneyHistoryRecord {
  id: string;
  requestId: string;
  amount: number;
  agentName: string;
  transactionId: string;
  status: AddMoneyStatus;
  remarks?: string | null;
  createdAt: string;
}

export interface AddMoneyRequestResponse {
  message?: string;
  request?: AddMoneyHistoryRecord;
}
