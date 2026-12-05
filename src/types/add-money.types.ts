export type AddMoneyStatus = "PENDING_PAYMENT" | "PAYMENT_SUBMITTED" | "UNDER_VERIFICATION" | "APPROVED" | "REJECTED" | "EXPIRED" | "CANCELLED";

export interface AddMoneyAgent {
  id: string;
  name: string;
  upiId: string;
  /** Admin-enabled; agent account can accept payments when true. */
  isActive: boolean;
  /** Logged in and connected; shown as Active on user screens when true. */
  isOnline: boolean;
}

export interface AddMoneyHistoryRecord {
  screenshotUrl?: string | null;
  id: string;
  requestId: string;
  amount: number;
  agentName: string;
  transactionId: string;
  status: AddMoneyStatus;
  remarks?: string | null;
  createdAt: string;
}

