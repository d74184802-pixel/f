"use client";

import { create } from "zustand";
import { getAddMoneyHistoryApi } from "@/src/api/addMoney.api";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type { AddMoneyHistoryRecord } from "@/src/types/add-money.types";

interface AddMoneyState {
  history: AddMoneyHistoryRecord[];
  isHistoryLoading: boolean;
  fetchHistory: () => Promise<void>;
  reset: () => void;
}

export const useAddMoneyStore = create<AddMoneyState>((set) => ({
  history: [],
  isHistoryLoading: false,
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
  reset: () => {
    set({
      history: [],
      isHistoryLoading: false,
    });
  },
}));
