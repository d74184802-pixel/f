export type WalletHistoryKind = "add" | "withdrawal";

export type WalletRequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED" | "CANCELLED";

export type WalletHistoryMetaLabel = "UTR" | "UPI" | "Ref";

export interface WalletHistoryEntry {
  id: string;
  kind: WalletHistoryKind;
  amount: number;
  status: WalletRequestStatus;
  createdAt: string;
  referenceLabel: WalletHistoryMetaLabel;
  reference: string;
  subtitle?: string;
  note?: string | null;
}

export interface WithdrawalHistoryRecord {
  paymentConfirmed: boolean;
  id: string;
  amount: number;
  status: string;
  upiId: string;
  rejectionReason?: string | null;
  createdAt: string;
  agentName?: string | null;
}
