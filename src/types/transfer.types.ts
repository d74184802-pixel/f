export type TransferRole = "USER" | "ADMIN" | "Agent";

export interface TransferAccessRule {
  id?: string;
  performerRole: TransferRole;
  fromRole: TransferRole;
  toRole: TransferRole;
  allowed: boolean;
}

export interface RolePair {
  fromRole: TransferRole;
  toRole: TransferRole;
}

export interface TransferMatrixGroup {
  performerRole: TransferRole;
  combinations: Array<RolePair & { allowed: boolean }>;
}

export interface TransferRulesResponse {
  roles: TransferRole[];
  rules: TransferAccessRule[];
  matrix: TransferMatrixGroup[];
}

export interface TransferAccessResponse {
  canTransfer: boolean;
  performerRole: TransferRole;
  allowedPairs: RolePair[];
  rules: TransferAccessRule[];
}

export interface TransferUser {
  id: string;
  publicId?: number;
  name: string;
  phone: string;
  role: TransferRole;
  balance: number;
}

export interface TransferRecord {
  id: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  note: string | null;
  performedById: string;
  createdAt: string;
  fromUser: Pick<TransferUser, "id" | "name" | "phone" | "role">;
  toUser: Pick<TransferUser, "id" | "name" | "phone" | "role">;
  performedBy: Pick<TransferUser, "id" | "name" | "phone" | "role">;
}

export interface TransferPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
