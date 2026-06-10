import { create } from "zustand";
import { getReferralApi } from "@/src/api/auth.api";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type { ReferralStatus } from "@/src/types/referral.types";

interface ReferralState {
  status: ReferralStatus | null;
  isLoading: boolean;
  error: string | null;
  hasLoaded: boolean;
  fetchReferral: (options?: { silent?: boolean }) => Promise<void>;
  reset: () => void;
}

export const useReferralStore = create<ReferralState>((set, get) => ({
  status: null,
  isLoading: false,
  error: null,
  hasLoaded: false,
  fetchReferral: async (options) => {
    const { status } = get();
    const silent = options?.silent ?? Boolean(status);

    if (!silent) {
      set({ isLoading: !status, error: null });
    } else {
      set({ error: null });
    }

    try {
      const data = await getReferralApi();
      set({ status: data, isLoading: false, hasLoaded: true });
    } catch (err) {
      set({
        error: getSafeApiErrorMessage(err),
        isLoading: false,
        hasLoaded: true,
      });
    }
  },
  reset: () => {
    set({
      status: null,
      isLoading: false,
      error: null,
      hasLoaded: false,
    });
  },
}));
