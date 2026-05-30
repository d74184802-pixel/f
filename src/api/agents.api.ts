import { api } from "@/src/api/axios";
import type { AddMoneyAgent } from "@/src/types/add-money.types";
import type { AdminAgent, CreateAdminAgentPayload } from "@/src/types/agent.types";

function normalizeAdminAgents(data: AdminAgent[] | { agents?: AdminAgent[] }): AdminAgent[] {
  return (Array.isArray(data) ? data : (data.agents ?? [])).map(normalizeAdminAgentRecord);
}

function normalizeAdminAgentRecord(agent: AdminAgent): AdminAgent {
  return {
    ...agent,
    isOnline: agent.isOnline ?? false,
  };
}

function normalizeAdminAgent(data: AdminAgent | { agent?: AdminAgent }): AdminAgent {
  if (data && typeof data === "object" && "agent" in data && data.agent) {
    return normalizeAdminAgentRecord(data.agent);
  }

  return normalizeAdminAgentRecord(data as AdminAgent);
}

function normalizeUserAgent(agent: AddMoneyAgent): AddMoneyAgent {
  return {
    ...agent,
    isOnline: agent.isOnline ?? false,
  };
}

export const getAgentsApi = async (): Promise<AddMoneyAgent[]> => {
  const response = await api.get<AddMoneyAgent[]>("/api/agents");

  return response.data.map(normalizeUserAgent);
};

export const getAdminAgentsApi = async (): Promise<AdminAgent[]> => {
  const response = await api.get<AdminAgent[] | { agents: AdminAgent[] }>("/api/admin/agents");

  return normalizeAdminAgents(response.data);
};

export const createAdminAgentApi = async (payload: CreateAdminAgentPayload): Promise<AdminAgent> => {
  const response = await api.post<AdminAgent | { agent: AdminAgent }>("/api/admin/create-agent", payload);

  return normalizeAdminAgent(response.data);
};

export const toggleAdminAgentApi = async (agentId: string, isActive: boolean): Promise<AdminAgent> => {
  const response = await api.patch<AdminAgent | { agent: AdminAgent }>(
    `/api/admin/toggle-agent/${agentId}`,
    { isActive },
  );

  return normalizeAdminAgent(response.data);
};
