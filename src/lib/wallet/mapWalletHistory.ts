import type { AddMoneyHistoryRecord, AddMoneyStatus } from "@/src/types/add-money.types";
import type {
  WalletHistoryEntry,
  WalletHistoryMetaLabel,
  WalletRequestStatus,
  WithdrawalHistoryRecord,
} from "@/src/types/walletHistory.types";
import type { WalletTransaction } from "@/src/types/wallet.types";

function isLikelyUpi(value: string): boolean {
  return value.includes("@");
}

function referenceLabelFor(kind: WalletHistoryEntry["kind"], value: string): WalletHistoryMetaLabel {
  if (kind === "add") {
    return "UTR";
  }

  return isLikelyUpi(value) ? "UPI" : "Ref";
}

export function normalizeWalletRequestStatus(value: string): WalletRequestStatus {
  const status = value.trim().toUpperCase();

  if (status === "APPROVED" || status === "CONFIRMED" || status === "COMPLETED" || status === "SUCCESS") {
    return "APPROVED";
  }

  if (status === "REJECTED" || status === "FAILED" || status === "DECLINED") {
    return "REJECTED";
  }

  if (status === "EXPIRED") {
    return "EXPIRED";
  }

  return "PENDING";
}

function mapAddMoneyStatus(status: AddMoneyStatus): WalletRequestStatus {
  if (status === "CONFIRMED") {
    return "APPROVED";
  }

  return normalizeWalletRequestStatus(status);
}

export function mapAddMoneyHistoryRecord(record: AddMoneyHistoryRecord): WalletHistoryEntry {
  return {
    id: `add-${record.id}`,
    kind: "add",
    amount: record.amount,
    status: mapAddMoneyStatus(record.status),
    createdAt: record.createdAt,
    referenceLabel: "UTR",
    reference: record.transactionId,
    subtitle: record.agentName,
    note: record.remarks,
  };
}

export function mapWithdrawalHistoryRecord(record: WithdrawalHistoryRecord): WalletHistoryEntry {
  return {
    id: `withdraw-${record.id}`,
    kind: "withdrawal",
    amount: record.amount,
    status: normalizeWalletRequestStatus(record.status),
    createdAt: record.createdAt,
    referenceLabel: referenceLabelFor("withdrawal", record.upiId),
    reference: record.upiId,
    subtitle: record.agentName ?? undefined,
    note: record.rejectionReason,
  };
}

export function mapWalletTransactionToHistoryEntry(transaction: WalletTransaction): WalletHistoryEntry | null {
  if (transaction.type !== "deposit" && transaction.type !== "withdrawal") {
    return null;
  }

  return {
    id: `txn-${transaction.id}`,
    kind: transaction.type === "deposit" ? "add" : "withdrawal",
    amount: Math.abs(transaction.amount),
    status: normalizeWalletRequestStatus(transaction.status),
    createdAt: transaction.createdAt,
    referenceLabel: referenceLabelFor(transaction.type === "deposit" ? "add" : "withdrawal", transaction.reference),
    reference: transaction.reference,
    subtitle: transaction.title,
  };
}

export function mergeWalletHistoryEntries(entries: WalletHistoryEntry[]): WalletHistoryEntry[] {
  const seen = new Set<string>();

  return entries
    .filter((entry) => {
      if (seen.has(entry.id)) {
        return false;
      }

      seen.add(entry.id);
      return true;
    })
    .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
}
