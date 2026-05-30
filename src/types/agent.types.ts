import type { AddMoneyAgent } from "@/src/types/add-money.types";

export interface AgentDashboardStats {
  currentBalance: number;
  pendingCount: number;
  approvedToday: number;
  rejectedToday: number;
}

export interface AgentPendingRequestUser {
  id?: string;
  name: string;
  phone?: string;
}

export interface AgentPendingRequest {
  id: string;
  requestId: string;
  user: AgentPendingRequestUser;
  amount: number;
  transactionId: string;
  screenshotUrl?: string | null;
  createdAt: string;
}

export interface RejectAgentRequestPayload {
  remarks: string;
}

export interface UpdateAgentUpiPayload {
  upiId: string;
}

export interface AdminAgent extends AddMoneyAgent {
  phone: string;
  currentBalance: number;
}

export interface CreateAdminAgentPayload {
  name: string;
  phone: string;
  upiId: string;
  currentBalance: number;
  isActive: boolean;
}
