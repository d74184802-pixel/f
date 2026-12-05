import { api } from "@/src/api/axios";
import type {
  AgentDashboardStats,
  AgentPendingRequest,
  RejectAgentRequestPayload,
} from "@/src/types/agent.types";

export const getAgentDashboardApi = async (): Promise<AgentDashboardStats> => {
  const response = await api.get<AgentDashboardStats>("/api/agent/dashboard");

  return response.data;
};

export const getAgentPendingRequestsApi = async (): Promise<AgentPendingRequest[]> => {
  const response = await api.get<AgentPendingRequest[] | { requests: AgentPendingRequest[] }>(
    "/api/agent/pending-requests",
  );

  const data = response.data;
  return Array.isArray(data) ? data : (data.requests ?? []);
};

export const approveAgentRequestApi = async (requestId: string): Promise<{ message?: string }> => {
  const response = await api.post<{ message?: string }>(`/api/agent/approve-request/${requestId}`);

  return response.data;
};

export const rejectAgentRequestApi = async (
  requestId: string,
  payload: RejectAgentRequestPayload,
): Promise<{ message?: string }> => {
  const response = await api.post<{ message?: string }>(`/api/agent/reject-request/${requestId}`, payload);

  return response.data;
};

