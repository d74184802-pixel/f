import { create } from "zustand";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import {
  approveWithdrawAgentRequestApi,
  createWithdrawalApi,
  getWalletTransactionsApi,
  getWithdrawAgentRequestsApi,
  getWithdrawAgentsApi,
  rejectWithdrawAgentRequestApi,
} from "@/src/api/wallet.api";
import { walletService } from "@/src/services/wallet.service";
import { useAuthStore } from "@/src/store/useAuthStore";
import type {
  CreateWithdrawalPayload,
  WalletTransaction,
  WithdrawAgent,
  WithdrawalPlayRequirements,
  WithdrawalRequest,
} from "@/src/types/wallet.types";

interface WalletState {
  balance: number;
  transactions: WalletTransaction[];
  withdrawAgents: WithdrawAgent[];
  withdrawalRequirements: WithdrawalPlayRequirements | null;
  agentRequests: WithdrawalRequest[];
  isLoading: boolean;
  isLoadingAgents: boolean;
  isLoadingAgentRequests: boolean;
  actionRequestId: string | null;
  hydrateWallet: () => Promise<void>;
  fetchWithdrawAgents: () => Promise<void>;
  createWithdrawal: (payload: CreateWithdrawalPayload) => Promise<void>;
  fetchAgentRequests: () => Promise<void>;
  approveAgentRequest: (requestId: string) => Promise<void>;
  rejectAgentRequest: (requestId: string, reason: string) => Promise<void>;
  addFunds: (amount: number, methodId: string) => Promise<void>;
  applyBalanceFromBackend: (balance: number) => void;
  reset: () => void;
}

function upsertAgentRequest(requests: WithdrawalRequest[], updated: WithdrawalRequest): WithdrawalRequest[] {
  const index = requests.findIndex((item) => item.id === updated.id);

  if (index === -1) {
    return [updated, ...requests];
  }

  const next = [...requests];
  next[index] = updated;
  return next;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  balance: 0,
  transactions: [],
  withdrawAgents: [],
  withdrawalRequirements: null,
  agentRequests: [],
  isLoading: false,
  isLoadingAgents: false,
  isLoadingAgentRequests: false,
  actionRequestId: null,
  hydrateWallet: async () => {
    set({ isLoading: true });
    try {
      await useAuthStore.getState().refreshUser();
      const { transactions } = await getWalletTransactionsApi({});
      const balance = useAuthStore.getState().user?.balance ?? 0;
      set({ balance, transactions, isLoading: false });
    } catch {
      const balance = useAuthStore.getState().user?.balance ?? 0;
      set({ balance, transactions: [], isLoading: false });
    }
  },
  fetchWithdrawAgents: async () => {
    set({ isLoadingAgents: true });
    try {
      const { agents, withdrawalRequirements } = await getWithdrawAgentsApi();
      set({ withdrawAgents: agents, withdrawalRequirements, isLoadingAgents: false });
    } catch {
      set({ withdrawAgents: [], withdrawalRequirements: null, isLoadingAgents: false });
      throw new Error("Failed to load withdrawal agents");
    }
  },
  createWithdrawal: async (payload) => {
    if (get().isLoading) {
      return;
    }

    set({ isLoading: true });
    try {
      await createWithdrawalApi(payload);
      await useAuthStore.getState().refreshUser();
      await get().hydrateWallet();
      set({ isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  fetchAgentRequests: async () => {
    set({ isLoadingAgentRequests: true });
    try {
      const { requests } = await getWithdrawAgentRequestsApi();
      set({ agentRequests: requests, isLoadingAgentRequests: false });
    } catch (error) {
      set({ agentRequests: [], isLoadingAgentRequests: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  approveAgentRequest: async (requestId) => {
    set({ actionRequestId: requestId });
    try {
      const { withdrawal } = await approveWithdrawAgentRequestApi(requestId);
      set((state) => ({
        agentRequests: upsertAgentRequest(state.agentRequests, withdrawal),
        actionRequestId: null,
      }));
      await useAuthStore.getState().refreshUser();
    } catch (error) {
      set({ actionRequestId: null });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  rejectAgentRequest: async (requestId, reason) => {
    set({ actionRequestId: requestId });
    try {
      const { withdrawal } = await rejectWithdrawAgentRequestApi(requestId, reason);
      set((state) => ({
        agentRequests: upsertAgentRequest(state.agentRequests, withdrawal),
        actionRequestId: null,
      }));
      await useAuthStore.getState().refreshUser();
    } catch (error) {
      set({ actionRequestId: null });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  addFunds: async (amount, methodId) => {
    if (get().isLoading) {
      return;
    }

    set({ isLoading: true });
    try {
      const transaction = await walletService.addMoney(amount, methodId);
      await useAuthStore.getState().refreshUser();
      const balance = useAuthStore.getState().user?.balance ?? 0;
      set((state) => ({
        balance,
        transactions: [transaction, ...state.transactions],
        isLoading: false,
      }));
    } catch (error) {
      set({ isLoading: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  applyBalanceFromBackend: (balance) => {
    if (typeof balance !== "number" || !Number.isFinite(balance)) {
      return;
    }

    set({ balance });
  },
  reset: () => {
    set({
      balance: 0,
      transactions: [],
      withdrawAgents: [],
      withdrawalRequirements: null,
      agentRequests: [],
      isLoading: false,
      isLoadingAgents: false,
      isLoadingAgentRequests: false,
      actionRequestId: null,
    });
  },
}));
