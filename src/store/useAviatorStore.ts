import { create } from "zustand";
import {
  cashOutAviatorBetApi,
  getAviatorStateApi,
  isAviatorDemoFallbackError,
  isAviatorPausedError,
  isAviatorPlayerForbiddenError,
  placeAviatorBetApi,
  sanitizeAviatorRound,
} from "@/src/api/aviator.api";
import { aviatorMockEngine } from "@/src/services/aviator.mock";
import { useAuthStore } from "@/src/store/useAuthStore";
import { bettingDeadline } from "@/src/utils/aviatorCountdown";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { betSchema } from "@/src/utils/validators";
import {
  AVIATOR_MAX_AUTO_CASHOUT,
  AVIATOR_MIN_AUTO_CASHOUT,
} from "@/src/utils/aviator.constants";
import { mergeCrashHistory, mergeLiveCashouts } from "@/src/utils/aviatorHistory";
import { elapsedMsForMultiplier, multiplierAtElapsedMs } from "@/src/utils/aviatorMath";
import type {
  AviatorBet,
  AviatorBetSlot,
  AviatorCrashHistoryItem,
  AviatorGameState,
  AviatorPhase,
  AviatorPublicCashout,
  AviatorRound,
} from "@/src/types/aviator.types";

interface SlotDraft {
  amount: number;
  autoCashOut: string;
  autoEnabled: boolean;
}

interface AviatorState {
  round: AviatorRound | null;
  bettingDeadline: number;
  displayMultiplier: number;
  myBets: AviatorBet[];
  recentCrashes: AviatorCrashHistoryItem[];
  liveCashouts: AviatorPublicCashout[];
  slotDrafts: Record<AviatorBetSlot, SlotDraft>;
  isMocked: boolean;
  isPaused: boolean;
  isHydrating: boolean;
  isPlacingBet: Record<AviatorBetSlot, boolean>;
  isCashingOut: Record<AviatorBetSlot, boolean>;
  error: string | null;
  lastWin: { slot: AviatorBetSlot; payout: number; multiplier: number } | null;
  hydrate: () => Promise<void>;
  applyServerState: (state: AviatorGameState) => void;
  syncRound: (round: AviatorRound | null) => void;
  syncTick: (payload: { roundId: string; multiplier: number; phase?: AviatorPhase }) => void;
  syncCrash: (payload: { roundId: string; crashPoint: number }) => void;
  syncSettlement: (payload: { bet: AviatorBet; updatedBalance?: number }) => void;
  pushLiveCashout: (item: AviatorPublicCashout) => void;
  setSlotAmount: (slot: AviatorBetSlot, amount: number) => void;
  setSlotAutoCashOut: (slot: AviatorBetSlot, value: string) => void;
  setSlotAutoEnabled: (slot: AviatorBetSlot, enabled: boolean) => void;
  placeBet: (slot: AviatorBetSlot) => Promise<void>;
  cashOut: (slot: AviatorBetSlot) => Promise<void>;
  getBetForSlot: (slot: AviatorBetSlot) => AviatorBet | null;
  clearLastWin: () => void;
  teardown: () => void;
}

const defaultDraft = (): SlotDraft => ({
  amount: 100,
  autoCashOut: "2.00",
  autoEnabled: false,
});

function applyBalance(balance: number): void {
  useAuthStore.getState().applyBalanceFromBackend(balance);
}

function parseAutoCashOut(draft: SlotDraft): number | undefined {
  if (!draft.autoEnabled) return undefined;
  const value = Number.parseFloat(draft.autoCashOut);
  if (!Number.isFinite(value)) {
    throw new Error("Enter a valid auto cash-out multiplier");
  }
  if (value < AVIATOR_MIN_AUTO_CASHOUT || value > AVIATOR_MAX_AUTO_CASHOUT) {
    throw new Error(`Auto cash-out must be between ${AVIATOR_MIN_AUTO_CASHOUT}x and ${AVIATOR_MAX_AUTO_CASHOUT}x`);
  }
  return Math.round(value * 100) / 100;
}

function computeDisplayMultiplier(round: AviatorRound | null): number {
  if (!round) return 1;
  if (round.phase === "crashed" && round.crashPoint) return round.crashPoint;
  if (round.phase === "flying" && round.flyingStartedAt) {
    const elapsed = Date.now() - new Date(round.flyingStartedAt).getTime();
    return multiplierAtElapsedMs(Math.max(0, elapsed));
  }
  return 1;
}

let mockUnsubscribe: (() => void) | null = null;
let rafId: number | null = null;

function startDisplayLoop(set: (partial: Partial<AviatorState>) => void, get: () => AviatorState): void {
  if (rafId !== null) return;

  const frame = (): void => {
    const { round } = get();
    if (round?.phase === "flying" || round?.phase === "crashed") {
      set({ displayMultiplier: computeDisplayMultiplier(round) });
    }
    rafId = window.requestAnimationFrame(frame);
  };

  rafId = window.requestAnimationFrame(frame);
}

function stopDisplayLoop(): void {
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

export const useAviatorStore = create<AviatorState>((set, get) => ({
  round: null,
  bettingDeadline: 0,
  displayMultiplier: 1,
  myBets: [],
  recentCrashes: [],
  liveCashouts: [],
  slotDrafts: { 1: defaultDraft(), 2: defaultDraft() },
  isMocked: false,
  isPaused: false,
  isHydrating: false,
  isPlacingBet: { 1: false, 2: false },
  isCashingOut: { 1: false, 2: false },
  error: null,
  lastWin: null,

  hydrate: async () => {
    set({ isHydrating: true, error: null });

    try {
      const state = await getAviatorStateApi();
      get().teardown();
      set({ isMocked: false, isPaused: state.paused === true });
      get().applyServerState(state);
      startDisplayLoop(set, get);
    } catch (error) {
      if (isAviatorDemoFallbackError(error)) {
        get().teardown();
        set({ isMocked: true, isPaused: false, error: null });
        if (!mockUnsubscribe) {
          mockUnsubscribe = aviatorMockEngine.subscribe((mockState) => {
            get().applyServerState(mockState);
          });
          aviatorMockEngine.start();
        }
        startDisplayLoop(set, get);
        return;
      }

      if (isAviatorPlayerForbiddenError(error)) {
        set({
          isPaused: false,
          isMocked: false,
          error:
            getSafeApiErrorMessage(error) ||
            "Aviator is only available on player accounts. Log in with a user account.",
        });
        return;
      }

      if (isAviatorPausedError(error)) {
        set({
          isPaused: true,
          isMocked: false,
          error: "Aviator is temporarily paused",
        });
        return;
      }

      const message = error instanceof Error ? error.message : "Failed to load Aviator";
      set({ error: message });
      throw error;
    } finally {
      set({ isHydrating: false });
    }
  },

  applyServerState: (state) => {
    const round = state.round ? sanitizeAviatorRound(state.round) : null;
    const displayMultiplier = computeDisplayMultiplier(round);
    if (typeof state.updatedBalance === "number") {
      applyBalance(state.updatedBalance);
    }
    set({
      round,
      bettingDeadline: bettingDeadline(round),
      displayMultiplier,
      myBets: state.myBets,
      recentCrashes: mergeCrashHistory(state.recentCrashes),
      liveCashouts: state.liveCashouts ?? get().liveCashouts,
      isPaused: state.paused === true,
    });
  },

  syncRound: (round) => {
    const safe = round ? sanitizeAviatorRound(round) : null;
    const previousId = get().round?.id;
    set({
      round: safe,
      bettingDeadline: bettingDeadline(safe),
      displayMultiplier: computeDisplayMultiplier(safe),
      lastWin: safe?.phase === "betting" && safe.id !== previousId ? null : get().lastWin,
      myBets: safe?.id !== previousId ? get().myBets.filter((bet) => bet.roundId === safe?.id) : get().myBets,
    });
  },

  syncTick: ({ roundId, multiplier, phase }) => {
    const current = get().round;
    if (!current || current.id !== roundId) return;

    const nextPhase = phase ?? current.phase;
    let flyingStartedAt = current.flyingStartedAt;

    if (nextPhase === "flying") {
      const elapsed = elapsedMsForMultiplier(Math.max(1.01, multiplier));
      flyingStartedAt = new Date(Date.now() - elapsed).toISOString();
    }

    set({
      round: {
        ...current,
        phase: nextPhase,
        flyingStartedAt,
      },
    });
  },

  syncCrash: ({ roundId, crashPoint }) => {
    const current = get().round;
    if (!current || current.id !== roundId) return;
    set({
      round: {
        ...current,
        phase: "crashed",
        crashPoint,
        currentMultiplier: crashPoint,
        crashedAt: new Date().toISOString(),
      },
      displayMultiplier: crashPoint,
      recentCrashes: mergeCrashHistory(
        [
          {
            roundId,
            crashPoint,
            settledAt: new Date().toISOString(),
            roundNumber: current.roundNumber,
          },
        ],
        get().recentCrashes,
      ),
    });
  },

  syncSettlement: ({ bet, updatedBalance }) => {
    if (typeof updatedBalance === "number") {
      applyBalance(updatedBalance);
    }
    set({
      myBets: get().myBets.map((item) => (item.id === bet.id ? bet : item)),
      lastWin:
        bet.status === "cashed_out" && bet.payout
          ? { slot: bet.slot, payout: bet.payout, multiplier: bet.cashOutMultiplier ?? 1 }
          : get().lastWin,
    });
  },

  pushLiveCashout: (item) => {
    set({ liveCashouts: mergeLiveCashouts(get().liveCashouts, item) });
  },

  setSlotAmount: (slot, amount) => {
    set({ slotDrafts: { ...get().slotDrafts, [slot]: { ...get().slotDrafts[slot], amount } } });
  },

  setSlotAutoCashOut: (slot, value) => {
    set({ slotDrafts: { ...get().slotDrafts, [slot]: { ...get().slotDrafts[slot], autoCashOut: value } } });
  },

  setSlotAutoEnabled: (slot, enabled) => {
    set({ slotDrafts: { ...get().slotDrafts, [slot]: { ...get().slotDrafts[slot], autoEnabled: enabled } } });
  },

  getBetForSlot: (slot) => {
    const roundId = get().round?.id;
    if (!roundId) return null;
    return get().myBets.find((bet) => bet.roundId === roundId && bet.slot === slot) ?? null;
  },

  placeBet: async (slot) => {
    if (get().isPaused) {
      throw new Error("Aviator is temporarily paused");
    }
    const round = get().round;
    const user = useAuthStore.getState().user;
    if (!round || round.phase !== "betting") {
      throw new Error("Betting is closed");
    }
    if (!user?.id) {
      throw new Error("Please log in to place a bet");
    }
    if (get().getBetForSlot(slot)) {
      throw new Error("Clear or wait for the current panel bet to settle");
    }

    const draft = get().slotDrafts[slot];
    betSchema.parse({ amount: draft.amount });
    const autoCashOut = parseAutoCashOut(draft);

    const previousBalance = useAuthStore.getState().user?.balance ?? 0;
    const pendingId = `pending_${slot}_${Date.now()}`;
    const optimisticBet: AviatorBet = {
      id: pendingId,
      roundId: round.id,
      slot,
      amount: draft.amount,
      autoCashOut: autoCashOut ?? null,
      status: "pending",
      cashOutMultiplier: null,
      payout: 0,
      placedAt: new Date().toISOString(),
    };

    set({
      isPlacingBet: { ...get().isPlacingBet, [slot]: true },
      myBets: [...get().myBets.filter((b) => !(b.roundId === round.id && b.slot === slot)), optimisticBet],
    });
    if (!get().isMocked) {
      applyBalance(Math.max(0, previousBalance - draft.amount));
    }

    try {
      if (get().isMocked) {
        const bet = aviatorMockEngine.placeBet({
          roundId: round.id,
          slot,
          amount: draft.amount,
          autoCashOut,
          userId: user.id,
        });
        applyBalance(Math.max(0, previousBalance - draft.amount));
        set({ myBets: [...get().myBets.filter((b) => b.id !== pendingId && b.id !== bet.id), bet] });
        return;
      }

      const { bet, balance } = await placeAviatorBetApi({
        roundId: round.id,
        slot,
        amount: draft.amount,
        autoCashOut,
      });
      if (typeof balance === "number") applyBalance(balance);
      set({ myBets: [...get().myBets.filter((b) => b.id !== pendingId && b.id !== bet.id), bet] });
    } catch (error) {
      set({
        myBets: get().myBets.filter((b) => b.id !== pendingId),
      });
      if (!get().isMocked) {
        applyBalance(previousBalance);
      }
      throw error;
    } finally {
      set({ isPlacingBet: { ...get().isPlacingBet, [slot]: false } });
    }
  },

  cashOut: async (slot) => {
    if (get().isPaused) {
      throw new Error("Aviator is temporarily paused");
    }
    const round = get().round;
    const bet = get().getBetForSlot(slot);
    if (!round || round.phase !== "flying" || !bet) {
      throw new Error("Nothing to cash out");
    }
    if (bet.status === "cashed_out" || bet.status === "lost") {
      throw new Error("Bet already settled");
    }

    const previousBalance = useAuthStore.getState().user?.balance ?? 0;
    const multiplier = get().displayMultiplier;
    const estimatedPayout = Math.floor(bet.amount * multiplier);
    const optimisticSettled: AviatorBet = {
      ...bet,
      status: "cashed_out",
      cashOutMultiplier: multiplier,
      payout: estimatedPayout,
    };

    set({ isCashingOut: { ...get().isCashingOut, [slot]: true } });
    get().syncSettlement({ bet: optimisticSettled });
    if (!get().isMocked) {
      applyBalance(previousBalance + estimatedPayout);
    }

    try {
      if (get().isMocked) {
        const { bet: settled, multiplier: mockMultiplier } = aviatorMockEngine.cashOut({
          roundId: round.id,
          betId: bet.id,
        });
        applyBalance(previousBalance + (settled.payout ?? 0));
        get().syncSettlement({ bet: settled });
        set({
          lastWin: { slot, payout: settled.payout ?? 0, multiplier: mockMultiplier },
        });
        return;
      }

      const { bet: settled, balance, multiplier: serverMultiplier } = await cashOutAviatorBetApi({
        roundId: round.id,
        betId: bet.id,
      });
      if (typeof balance === "number") applyBalance(balance);
      get().syncSettlement({ bet: settled, updatedBalance: balance ?? undefined });
      set({ lastWin: { slot, payout: settled.payout ?? 0, multiplier: serverMultiplier } });
    } catch (error) {
      get().syncSettlement({ bet });
      if (!get().isMocked) {
        applyBalance(previousBalance);
      }
      throw error;
    } finally {
      set({ isCashingOut: { ...get().isCashingOut, [slot]: false } });
    }
  },

  clearLastWin: () => set({ lastWin: null }),

  teardown: () => {
    stopDisplayLoop();
    if (mockUnsubscribe) {
      mockUnsubscribe();
      mockUnsubscribe = null;
    }
    aviatorMockEngine.stop();
    set({ isMocked: false });
  },
}));
