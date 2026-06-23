"use client";

import { create } from "zustand";
import {
  applyRiskToQueueApi,
  buildQueueList,
  editUpcomingResultApi,
  getRiskAnalysisApi,
  getSystemWalletApi,
  getUpcomingResultsApi,
  parseAdminRiskError,
  publishResultApi,
  setFollowQueueResultApi,
} from "@/src/api/admin.api";
import {
  getCurrentRoundBetsApi,
  getSystemBalanceApi,
  type CurrentRoundBetsResponse,
  type SystemBalanceResponse,
} from "@/src/api/analytics.api";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type {
  EditResultResponse,
  OutcomeRisk,
  ProtectionModePayload,
  QueueOutcome,
  RiskAnalysis,
  SystemWallet,
} from "@/src/types/admin.types";

interface AdminState {
  currentPrediction: QueueOutcome | null;
  nextFive: QueueOutcome[];
  houseWallet: SystemWallet | null;
  gameWallets: SystemWallet[];
  riskAnalysis: RiskAnalysis | null;
  protectionMode: boolean;
  protectionAlert: string | null;
  followQueueResult: boolean;
  isSavingFollowQueue: boolean;
  currentRoundBets: CurrentRoundBetsResponse | null;
  systemBalance: SystemBalanceResponse | null;
  isLoading: boolean;
  isRiskLoading: boolean;
  isAnalyticsLoading: boolean;
  isPublishing: boolean;
  isApplyingRisk: boolean;
  editingIndex: number | null;
  historyRefreshKey: number;
  analyticsRefreshKey: number;
  error: string | null;
  fetchUpcomingQueue: (options?: { silent?: boolean }) => Promise<void>;
  setFollowQueueResult: (enabled: boolean) => Promise<void>;
  syncFollowQueueResult: (enabled: boolean) => void;
  fetchRiskDashboard: (options?: { silent?: boolean }) => Promise<void>;
  fetchAdminAnalytics: (options?: { silent?: boolean }) => Promise<void>;
  editResult: (data: {
    index: number;
    number: number;
    colors?: string[];
    color?: string;
  }) => Promise<EditResultResponse>;
  applyRiskToQueue: () => Promise<void>;
  publishResult: () => Promise<QueueOutcome | null>;
  syncUpcoming: (payload: UpcomingQueuePayload) => void;
  setProtectionFromSocket: (payload: ProtectionModePayload) => void;
  bumpHistoryRefresh: () => void;
  bumpAnalyticsRefresh: () => void;
}

type UpcomingQueuePayload =
  | QueueOutcome[]
  | {
      current?: QueueOutcome;
      nextFive?: QueueOutcome[];
      queue?: QueueOutcome[];
    };

function applyQueuePayload(payload: UpcomingQueuePayload): Pick<AdminState, "currentPrediction" | "nextFive"> {
  if (Array.isArray(payload)) {
    return {
      currentPrediction: payload[0] ?? null,
      nextFive: payload.slice(1, 6),
    };
  }

  if (payload.current) {
    return {
      currentPrediction: payload.current,
      nextFive: payload.nextFive ?? [],
    };
  }

  if (payload.queue?.length) {
    return {
      currentPrediction: payload.queue[0] ?? null,
      nextFive: payload.queue.slice(1, 6),
    };
  }

  return { currentPrediction: null, nextFive: [] };
}

function applyFullQueue(queue: QueueOutcome[]): Pick<AdminState, "currentPrediction" | "nextFive"> {
  return {
    currentPrediction: queue[0] ?? null,
    nextFive: queue.slice(1, 6),
  };
}

/** Bumps when socket pushes queue — in-flight REST fetches must not overwrite. */
let upcomingQueueFetchGen = 0;

export const useAdminStore = create<AdminState>((set, get) => ({
  currentPrediction: null,
  nextFive: [],
  houseWallet: null,
  gameWallets: [],
  riskAnalysis: null,
  protectionMode: false,
  protectionAlert: null,
  followQueueResult: false,
  isSavingFollowQueue: false,
  currentRoundBets: null,
  systemBalance: null,
  isLoading: false,
  isRiskLoading: false,
  isAnalyticsLoading: false,
  isPublishing: false,
  isApplyingRisk: false,
  editingIndex: null,
  historyRefreshKey: 0,
  analyticsRefreshKey: 0,
  error: null,
  fetchUpcomingQueue: async (options) => {
    const silent = options?.silent ?? false;
    const fetchGen = ++upcomingQueueFetchGen;
    if (!silent) {
      set({ isLoading: true, error: null });
    }
    try {
      const data = await getUpcomingResultsApi();
      if (fetchGen !== upcomingQueueFetchGen) {
        return;
      }
      set({
        ...applyQueuePayload(data),
        riskAnalysis: data.risk ?? get().riskAnalysis,
        protectionMode: data.protectionMode ?? data.risk?.protectionMode ?? get().protectionMode,
        followQueueResult: data.followQueueResult ?? get().followQueueResult,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      if (fetchGen !== upcomingQueueFetchGen) {
        return;
      }
      const message = getSafeApiErrorMessage(error);
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },
  fetchRiskDashboard: async (options) => {
    const silent = options?.silent ?? false;
    if (!silent) {
      set({ isRiskLoading: true, error: null });
    }
    try {
      const [walletResponse, riskAnalysis] = await Promise.all([
        getSystemWalletApi(),
        getRiskAnalysisApi(),
      ]);
      const colorWallet =
        walletResponse.wallets?.find((wallet) => wallet.game === "color") ?? walletResponse;
      set({
        houseWallet: colorWallet,
        gameWallets: walletResponse.wallets ?? [colorWallet],
        riskAnalysis,
        protectionMode: riskAnalysis.protectionMode,
        isRiskLoading: false,
        error: null,
      });
    } catch (error) {
      const message = getSafeApiErrorMessage(error);
      set({ isRiskLoading: false, error: message });
      throw new Error(message);
    }
  },
  fetchAdminAnalytics: async (options) => {
    const silent = options?.silent ?? false;
    if (!silent) {
      set({ isAnalyticsLoading: true });
    }
    try {
      const [currentRoundBets, systemBalance] = await Promise.all([
        getCurrentRoundBetsApi(),
        getSystemBalanceApi(),
      ]);
      set({
        currentRoundBets,
        systemBalance,
        isAnalyticsLoading: false,
        error: null,
      });
    } catch (error) {
      const message = getSafeApiErrorMessage(error);
      set({ isAnalyticsLoading: false, error: message });
      throw new Error(message);
    }
  },
  editResult: async (data) => {
    set({ editingIndex: data.index, error: null });
    try {
      const response = await editUpcomingResultApi(data);
      set({
        ...applyFullQueue(response.queue),
        editingIndex: null,
        error: null,
      });
      if (response.risk && typeof response.safe === "boolean") {
        const currentRisk = get().riskAnalysis;
        if (currentRisk) {
          const outcomes = currentRisk.outcomes.map((outcome) =>
            outcome.number === response.risk!.number ? response.risk! : outcome,
          );
          set({
            riskAnalysis: {
              ...currentRisk,
              outcomes,
            },
          });
        }
      }
      return response;
    } catch (error) {
      const message = getSafeApiErrorMessage(error);
      set({ editingIndex: null, error: message });
      throw new Error(message);
    }
  },
  applyRiskToQueue: async () => {
    set({ isApplyingRisk: true, error: null });
    try {
      const response = await applyRiskToQueueApi();
      if (response.current) {
        set((state) => ({
          currentPrediction: response.current,
          isApplyingRisk: false,
          error: null,
        }));
      } else {
        set({ isApplyingRisk: false });
      }
      await get().fetchUpcomingQueue({ silent: true });
      await get().fetchRiskDashboard({ silent: true });
    } catch (error) {
      const parsed = parseAdminRiskError(error);
      if (parsed.protectionMode && parsed.risk) {
        set({
          protectionMode: true,
          protectionAlert: parsed.message,
          riskAnalysis: parsed.risk,
          isApplyingRisk: false,
        });
      } else {
        set({ isApplyingRisk: false, error: parsed.message });
      }
      throw new Error(parsed.message);
    }
  },
  publishResult: async () => {
    set({ isPublishing: true, error: null });
    try {
      const response = await publishResultApi();
      const updates: Partial<AdminState> = {
        isPublishing: false,
        error: null,
        historyRefreshKey: get().historyRefreshKey + 1,
        analyticsRefreshKey: get().analyticsRefreshKey + 1,
        protectionMode: false,
        protectionAlert: null,
      };
      if (response.queue?.length) {
        Object.assign(updates, applyFullQueue(response.queue));
      } else {
        void get().fetchUpcomingQueue({ silent: true }).catch(() => undefined);
      }
      if (typeof response.systemWalletBalance === "number") {
        const wallet = get().houseWallet;
        updates.houseWallet = wallet
          ? { ...wallet, balance: response.systemWalletBalance, updatedAt: new Date().toISOString() }
          : {
              id: "house-wallet",
              balance: response.systemWalletBalance,
              updatedAt: new Date().toISOString(),
            };
      }
      set(updates);
      void get().fetchRiskDashboard({ silent: true }).catch(() => undefined);
      return response.result;
    } catch (error) {
      const parsed = parseAdminRiskError(error);
      if (parsed.protectionMode) {
        set({
          protectionMode: true,
          protectionAlert: parsed.message,
          riskAnalysis: parsed.risk ?? get().riskAnalysis,
          isPublishing: false,
          error: parsed.message,
        });
      } else {
        set({ isPublishing: false, error: parsed.message });
      }
      throw new Error(parsed.message);
    }
  },
  syncUpcoming: (payload) => {
    upcomingQueueFetchGen += 1;
    set(applyQueuePayload(payload));
  },
  setFollowQueueResult: async (enabled) => {
    set({ isSavingFollowQueue: true, error: null });
    try {
      const response = await setFollowQueueResultApi(enabled);
      set({
        followQueueResult: response.followQueueResult,
        isSavingFollowQueue: false,
        error: null,
      });
      if (!enabled) {
        await get().fetchUpcomingQueue({ silent: true });
      }
    } catch (error) {
      const message = getSafeApiErrorMessage(error);
      set({ isSavingFollowQueue: false, error: message });
      throw new Error(message);
    }
  },
  syncFollowQueueResult: (enabled) => {
    set({ followQueueResult: enabled });
  },
  setProtectionFromSocket: (payload) => {
    set({
      protectionMode: payload.protectionMode,
      protectionAlert: payload.message ?? "Protection mode active",
      riskAnalysis: payload.risk ?? get().riskAnalysis,
    });
    void get().fetchRiskDashboard({ silent: true }).catch(() => undefined);
  },
  bumpHistoryRefresh: () => {
    set((state) => ({ historyRefreshKey: state.historyRefreshKey + 1 }));
  },
  bumpAnalyticsRefresh: () => {
    set((state) => ({ analyticsRefreshKey: state.analyticsRefreshKey + 1 }));
  },
}));

export function useAdminQueueList(): QueueOutcome[] {
  const current = useAdminStore((state) => state.currentPrediction);
  const nextFive = useAdminStore((state) => state.nextFive);

  if (!current) {
    return [];
  }

  return buildQueueList(current, nextFive);
}

export function findOutcomeRisk(
  outcomes: OutcomeRisk[] | undefined,
  number: number,
): OutcomeRisk | undefined {
  return outcomes?.find((outcome) => outcome.number === number);
}
