export type TransactionType = "deposit" | "withdrawal" | "bet" | "win" | "bonus";

export type TransactionStatus = "completed" | "pending" | "failed";

export interface WalletTransaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  status: TransactionStatus;
  createdAt: string;
  reference: string;
}

export interface PaymentMethod {
  id: string;
  label: string;
  detail: string;
  feeLabel: string;
}

export interface WithdrawAgent {
  id: string;
  name: string;
}

export interface WithdrawalPlayRequirements {
  withdrawableWinnings: number;
  hasQualifyingRecharge: boolean;
  minRechargeAmount: number;
  minPlayAmount: number;
  totalPlayed: number;
  isEligible: boolean;
}

export interface WithdrawalRequestUser {
  id: string;
  name: string;
  phone: string;
  balance?: number;
}

export type WithdrawalRequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

export interface WithdrawalRequest {
  id: string;
  userId: string;
  withdrawalAgentId: string | null;
  amount: number;
  upiId: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  status: WithdrawalRequestStatus;
  rejectionReason: string | null;
  paymentConfirmed: boolean;
  createdAt: string;
  user: WithdrawalRequestUser;
  withdrawalAgent?: { id: string; name: string; balance?: number } | null;
}

export interface CreateWithdrawalPayload {
  withdrawalAgentId: string;
  amount: number;
  upiId: string;
  accountHolderName?: string;
  accountNumber?: string;
  ifscCode?: string;
  bankName?: string;
}
