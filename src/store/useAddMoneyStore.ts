"use client";

import { create } from "zustand";
import { createAddMoneyRequestApi, getAddMoneyHistoryApi } from "@/src/api/addMoney.api";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type { AddMoneyHistoryRecord, AddMoneyRequestPayload } from "@/src/types/add-money.types";

interface AddMoneyState {
  history: AddMoneyHistoryRecord[];
  isHistoryLoading: boolean;
  isSubmitting: boolean;
  lastSubmittedRequest: AddMoneyHistoryRecord | null;
  fetchHistory: () => Promise<void>;
  submitRequest: (payload: AddMoneyRequestPayload) => Promise<void>;
  reset: () => void;
}

export const useAddMoneyStore = create<AddMoneyState>((set, get) => ({
  history: [],
  isHistoryLoading: false,
  isSubmitting: false,
  lastSubmittedRequest: null,
  fetchHistory: async () => {
    set({ isHistoryLoading: true });
    try {
      const history = await getAddMoneyHistoryApi();
      set({ history, isHistoryLoading: false });
    } catch (error) {
      set({ history: [], isHistoryLoading: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  submitRequest: async (payload) => {
    if (get().isSubmitting) {
      return;
    }

    set({ isSubmitting: true });
    try {
      const response = await createAddMoneyRequestApi(payload);
      const request = response.request ?? null;
      const history = await getAddMoneyHistoryApi();
      set({
        history,
        lastSubmittedRequest: request ?? history.find((item) => item.transactionId === payload.transactionId) ?? null,
        isSubmitting: false,
      });
    } catch (error) {
      set({ isSubmitting: false });
      throw new Error(getSafeApiErrorMessage(error));
    }
  },
  reset: () => {
    set({
      history: [],
      isHistoryLoading: false,
      isSubmitting: false,
      lastSubmittedRequest: null,
    });
  },
}));
