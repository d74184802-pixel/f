import { create } from "zustand";
import { getTransferAccessApi } from "@/src/api/transfer.api";
import type { RolePair, TransferAccessRule, TransferRole } from "@/src/types/transfer.types";

interface TransferState {
  canTransfer: boolean;
  performerRole: TransferRole | null;
  allowedPairs: RolePair[];
  rules: TransferAccessRule[];
  hasLoadedAccess: boolean;
  fetchAccess: () => Promise<void>;
  reset: () => void;
}

export const useTransferStore = create<TransferState>((set) => ({
  canTransfer: false,
  performerRole: null,
  allowedPairs: [],
  rules: [],
  hasLoadedAccess: false,
  fetchAccess: async () => {
    try {
      const data = await getTransferAccessApi();
      set({
        canTransfer: data.canTransfer,
        performerRole: data.performerRole,
        allowedPairs: data.allowedPairs,
        rules: data.rules,
        hasLoadedAccess: true,
      });
    } catch {
      set({
        canTransfer: false,
        performerRole: null,
        allowedPairs: [],
        rules: [],
        hasLoadedAccess: true,
      });
    }
  },
  reset: () => {
    set({
      canTransfer: false,
      performerRole: null,
      allowedPairs: [],
      rules: [],
      hasLoadedAccess: false,
    });
  },
}));
