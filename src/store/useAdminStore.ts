"use client";

import { create } from "zustand";
import {
  buildQueueList,
  editUpcomingResultApi,
  getUpcomingResultsApi,
  publishResultApi,
} from "@/src/api/admin.api";
import {
  getCurrentRoundBetsApi,
  getSystemBalanceApi,
  type CurrentRoundBetsResponse,
  type SystemBalanceResponse,
} from "@/src/api/analytics.api";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type { QueueOutcome } from "@/src/types/admin.types";

interface AdminState {
  currentPrediction: QueueOutcome | null;
  nextFive: QueueOutcome[];
  currentRoundBets: CurrentRoundBetsResponse | null;
  systemBalance: SystemBalanceResponse | null;
  isLoading: boolean;
  isAnalyticsLoading: boolean;
  isPublishing: boolean;
  editingIndex: number | null;
  historyRefreshKey: number;
  analyticsRefreshKey: number;
  error: string | null;
  fetchUpcomingQueue: (options?: { silent?: boolean }) => Promise<void>;
  fetchAdminAnalytics: (options?: { silent?: boolean }) => Promise<void>;
  editResult: (data: { index: number; number: number; colors?: string[] }) => Promise<void>;
  publishResult: () => Promise<QueueOutcome | null>;
  syncUpcoming: (payload: UpcomingQueuePayload) => void;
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

export const useAdminStore = create<AdminState>((set) => ({
  currentPrediction: null,
  nextFive: [],
  currentRoundBets: null,
  systemBalance: null,
  isLoading: false,
  isAnalyticsLoading: false,
  isPublishing: false,
  editingIndex: null,
  historyRefreshKey: 0,
  analyticsRefreshKey: 0,
  error: null,
  fetchUpcomingQueue: async (options) => {
    const silent = options?.silent ?? false;
    if (!silent) {
      set({ isLoading: true, error: null });
    }
    try {
      const data = await getUpcomingResultsApi();
      set({
        currentPrediction: data.current,
        nextFive: data.nextFive,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      const message = getSafeApiErrorMessage(error);
      set({ isLoading: false, error: message });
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
    } catch (error) {
      const message = getSafeApiErrorMessage(error);
      set({ editingIndex: null, error: message });
      throw new Error(message);
    }
  },
  publishResult: async () => {
    set({ isPublishing: true, error: null });
    try {
      const response = await publishResultApi();
      set({
        ...applyFullQueue(response.queue),
        isPublishing: false,
        error: null,
        historyRefreshKey: useAdminStore.getState().historyRefreshKey + 1,
        analyticsRefreshKey: useAdminStore.getState().analyticsRefreshKey + 1,
      });
      return response.result;
    } catch (error) {
      const message = getSafeApiErrorMessage(error);
      set({ isPublishing: false, error: message });
      throw new Error(message);
    }
  },
  syncUpcoming: (payload) => {
    set(applyQueuePayload(payload));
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
