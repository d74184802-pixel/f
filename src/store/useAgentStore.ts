"use client";

import { create } from "zustand";
import {
  createAdminAgentApi,
  getAdminAgentsApi,
  getAgentsApi,
  toggleAdminAgentApi,
} from "@/src/api/agents.api";
import { useAuthStore } from "@/src/store/useAuthStore";
import {
  approveAgentRequestApi,
  getAgentDashboardApi,
  getAgentPendingRequestsApi,
  rejectAgentRequestApi,
  updateAgentUpiApi,
} from "@/src/api/agentDashboard.api";
import { mergeAgentPendingRequests, resetAgentPendingSeen } from "@/src/lib/notifications/agentPaymentSync";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type { AddMoneyAgent } from "@/src/types/add-money.types";
import type {
  AdminAgent,
  AgentDashboardStats,
  AgentPendingRequest,
  CreateAdminAgentPayload,
} from "@/src/types/agent.types";

interface AgentState {
  agents: AddMoneyAgent[];
  dashboard: AgentDashboardStats | null;
  pendingRequests: AgentPendingRequest[];
  adminAgents: AdminAgent[];
  currentUpiId: string;
  isLoadingAgents: boolean;
  isDashboardLoading: boolean;
  isPendingLoading: boolean;
  isAdminAgentsLoading: boolean;
  isCreatingAdminAgent: boolean;
  isUpdatingUpi: boolean;
  actionRequestId: string | null;
  toggleAgentId: string | null;
  fetchAgents: () => Promise<void>;
  fetchDashboard: () => Promise<void>;
  fetchPendingRequests: () => Promise<void>;
  approveRequest: (requestId: string) => Promise<void>;
  rejectRequest: (requestId: string, remarks: string) => Promise<void>;
  updateUpi: (upiId: string) => Promise<void>;
  fetchAdminAgents: () => Promise<void>;
  createAdminAgent: (payload: CreateAdminAgentPayload) => Promise<void>;
  toggleAdminAgent: (agentId: string, isActive: boolean) => Promise<void>;
  applyAgentPresence: (agentId: string, isOnline: boolean) => void;
  reset: () => void;
}

function upsertAdminAgent(agents: AdminAgent[], updated: AdminAgent): AdminAgent[] {
  const index = agents.findIndex((agent) => agent.id === updated.id);
  if (index === -1) {
    return [updated, ...agents];
  }

  const next = [...agents];
  next[index] = updated;
  return next;
}

export const useAgentStore = create<AgentState>((set, get) => ({
  agents: [],
  dashboard: null,
  pendingRequests: [],
  adminAgents: [],
  currentUpiId: "",
  isLoadingAgents: false,
  isDashboardLoading: false,
  isPendingLoading: false,
  isAdminAgentsLoading: false,
  isCreatingAdminAgent: false,
  isUpdatingUpi: false,
  actionRequestId: null,
  toggleAgentId: null,
  fetchAgents: async () => {
    set({ isLoadingAgents: true });
    try {
      const agents = await getAgentsApi();
      set({ agents, isLoadingAgents: false });
    } catch (error) {
      set({ agents: [], isLoadingAgents: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  fetchDashboard: async () => {
    set({ isDashboardLoading: true });
    try {
      const dashboard = await getAgentDashboardApi();
      const userId = useAuthStore.getState().user?.id;
      let currentUpiId = get().currentUpiId;

      if (userId) {
        try {
          const agents = await getAgentsApi();
          const selfUpi = agents.find((agent) => agent.id === userId)?.upiId;
          if (selfUpi) {
            currentUpiId = selfUpi;
          }
        } catch {
          console.error("Failed to fetch agents");
        }
      }

      set({ dashboard, currentUpiId, isDashboardLoading: false });
    } catch (error) {
      set({ dashboard: null, isDashboardLoading: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  fetchPendingRequests: async () => {
    set({ isPendingLoading: true });
    try {
      const pendingRequests = await getAgentPendingRequestsApi();
      mergeAgentPendingRequests(pendingRequests);
    } catch (error) {
      set({ pendingRequests: [], isPendingLoading: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  approveRequest: async (requestId) => {
    set({ actionRequestId: requestId });
    try {
      await approveAgentRequestApi(requestId);
      set((state) => ({
        pendingRequests: state.pendingRequests.filter((request) => request.id !== requestId),
        actionRequestId: null,
      }));
      await Promise.all([get().fetchDashboard(), get().fetchPendingRequests()]);
    } catch (error) {
      set({ actionRequestId: null });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  rejectRequest: async (requestId, remarks) => {
    set({ actionRequestId: requestId });
    try {
      await rejectAgentRequestApi(requestId, { remarks });
      set((state) => ({
        pendingRequests: state.pendingRequests.filter((request) => request.id !== requestId),
        actionRequestId: null,
      }));
      await Promise.all([get().fetchDashboard(), get().fetchPendingRequests()]);
    } catch (error) {
      set({ actionRequestId: null });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  updateUpi: async (upiId) => {
    set({ isUpdatingUpi: true });
    try {
      const response = await updateAgentUpiApi({ upiId });
      set({ currentUpiId: response.upiId ?? upiId, isUpdatingUpi: false });
    } catch (error) {
      set({ isUpdatingUpi: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  fetchAdminAgents: async () => {
    set({ isAdminAgentsLoading: true });
    try {
      const adminAgents = await getAdminAgentsApi();
      set({ adminAgents, isAdminAgentsLoading: false });
    } catch (error) {
      set({ adminAgents: [], isAdminAgentsLoading: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  createAdminAgent: async (payload) => {
    set({ isCreatingAdminAgent: true });
    try {
      const agent = await createAdminAgentApi(payload);
      set((state) => ({
        adminAgents: upsertAdminAgent(state.adminAgents, agent),
        isCreatingAdminAgent: false,
      }));
    } catch (error) {
      set({ isCreatingAdminAgent: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  toggleAdminAgent: async (agentId, isActive) => {
    set({ toggleAgentId: agentId });
    try {
      const updated = await toggleAdminAgentApi(agentId, isActive);
      set((state) => ({
        adminAgents: upsertAdminAgent(state.adminAgents, updated),
        toggleAgentId: null,
      }));
    } catch (error) {
      set({ toggleAgentId: null });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  applyAgentPresence: (agentId, isOnline) => {
    set((state) => ({
      agents: state.agents.map((agent) => (agent.id === agentId ? { ...agent, isOnline } : agent)),
      adminAgents: state.adminAgents.map((agent) =>
        agent.id === agentId ? { ...agent, isOnline } : agent,
      ),
    }));
  },
  reset: () => {
    resetAgentPendingSeen();
    set({
      agents: [],
      dashboard: null,
      pendingRequests: [],
      adminAgents: [],
      currentUpiId: "",
      isLoadingAgents: false,
      isDashboardLoading: false,
      isPendingLoading: false,
      isAdminAgentsLoading: false,
      isCreatingAdminAgent: false,
      isUpdatingUpi: false,
      actionRequestId: null,
      toggleAgentId: null,
    });
  },
}));
