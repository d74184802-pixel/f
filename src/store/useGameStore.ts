import { create } from "zustand";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { betSchema } from "@/src/utils/validators";
import { placeBetApi } from "@/src/api/bet.api";
import {
  getCurrentRoundApi,
  getResultsHistoryApi,
  RESULTS_PAGE_SIZE,
} from "@/src/api/results.api";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useWalletStore } from "@/src/store/useWalletStore";
import {
  LOCK_BEFORE_END_SECONDS,
  ROUND_DURATION_SECONDS,
} from "@/src/utils/constants";
import { calculatePayout, deriveColorsFromNumber } from "@/src/utils/payout";
import type {
  Bet,
  ColorChoice,
  GameResult,
  GameRound,
  NumberChoice,
} from "@/src/types/game.types";

export type PublishedOutcome = {
  number: number;
  color?: string;
  result?: string;
  colors?: string[];
  roundId?: string;
  roundNumber?: number;
  settledAt?: string;
};

export type ActiveBetType = "color" | "number" | null;

interface GameState {
  currentRound: GameRound | null;
  timer: number;
  activeBetType: ActiveBetType;
  selectedColor: ColorChoice | null;
  selectedNumber: NumberChoice | null;
  betAmount: number;
  result: GameResult | null;
  currentResult: GameResult | null;
  walletBalance: number;
  bets: Bet[];
  results: GameResult[];
  resultsOffset: number;
  hasMoreResults: boolean;
  isPlacingBet: boolean;
  isLoadingResults: boolean;
  isLoadingMoreResults: boolean;
  error: string | null;
  lastOutcome: "won" | "lost" | null;
  hydrateRound: () => Promise<void>;
  hydrateResults: (limit?: number) => Promise<void>;
  loadMoreResults: () => Promise<void>;
  syncRound: (round: GameRound | null) => void;
  setTimer: (timer: number) => void;
  applyWalletBalanceFromBackend: (balance: number) => void;
  applyPublishedResult: (result: GameResult) => void;
  handlePublishedResult: (outcome: PublishedOutcome) => void;
  setBetAmount: (amount: number) => void;
  openColorBet: (color: ColorChoice) => void;
  openNumberBet: (number: NumberChoice) => void;
  closeBetModal: () => void;
  placeBet: (amount: number) => Promise<Bet>;
  confirmBet: (amount: number) => Promise<Bet>;
  settleRound: () => Promise<GameResult | null>;
  startNextRound: () => Promise<void>;
  clearOutcome: () => void;
}

export const CURRENT_ROUND_STORAGE_KEY = "Fastwin-current-round";

function normalizeOutcomeColor(color: string): ColorChoice {
  const value = color.toLowerCase();
  if (value === "green" || value === "violet") {
    return value;
  }
  return "red";
}

function outcomeToGameResult(
  outcome: PublishedOutcome,
  roundId: string,
): GameResult {
  const number = outcome.number as NumberChoice;
  const color = normalizeOutcomeColor(
    outcome.color ?? outcome.result ?? deriveColorsFromNumber(number)[0],
  );
  const colors =
    outcome.colors && outcome.colors.length > 0
      ? outcome.colors.map(normalizeOutcomeColor)
      : [color];

  return {
    roundId,
    roundNumber: outcome.roundNumber,
    number,
    colors,
    color,
    settledAt: outcome.settledAt ?? new Date().toISOString(),
  };
}

function computeRoundOutcome(
  bets: Bet[],
  result: GameResult,
  roundId: string,
): "won" | "lost" | null {
  const roundBets = bets.filter((bet) => bet.roundId === roundId);
  if (roundBets.length === 0) {
    return null;
  }

  return roundBets.some((bet) => calculatePayout(bet, result).totalPayout > 0)
    ? "won"
    : "lost";
}

function writeStoredRound(round: GameRound): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CURRENT_ROUND_STORAGE_KEY, JSON.stringify(round));
}

export const useGameStore = create<GameState>((set, get) => ({
  currentRound: null,
  timer: ROUND_DURATION_SECONDS,
  activeBetType: null,
  selectedColor: null,
  selectedNumber: null,
  betAmount: 100,
  result: null,
  currentResult: null,
  walletBalance: 0,
  bets: [],
  results: [],
  resultsOffset: 0,
  hasMoreResults: false,
  isPlacingBet: false,
  isLoadingResults: false,
  isLoadingMoreResults: false,
  error: null,
  lastOutcome: null,
  hydrateRound: async () => {
    try {
      const apiRound = await getCurrentRoundApi();

      writeStoredRound(apiRound);
      set({
        currentRound: apiRound,
        timer: apiRound.timer ?? ROUND_DURATION_SECONDS,
        activeBetType: null,
        selectedColor: null,
        selectedNumber: null,
        lastOutcome: null,
      });
    } catch (error) {
      set({ error: getSafeApiErrorMessage(error) });
    }
  },
  hydrateResults: async (limit = RESULTS_PAGE_SIZE) => {
    if (get().isLoadingResults) {
      return;
    }

    const hasExistingResults = get().results.length > 0;

    if (!hasExistingResults) {
      set({ isLoadingResults: true, error: null });
    }

    try {
      const page = await getResultsHistoryApi({ limit, offset: 0 });
      set({
        results: page.items,
        resultsOffset: page.items.length,
        hasMoreResults: page.pagination.hasMore,
        isLoadingResults: false,
        error: null,
      });
    } catch (error) {
      set({ isLoadingResults: false, error: getSafeApiErrorMessage(error) });
    }
  },
  loadMoreResults: async () => {
    const { isLoadingMoreResults, hasMoreResults, resultsOffset, results } =
      get();

    if (isLoadingMoreResults || !hasMoreResults) {
      return;
    }

    set({ isLoadingMoreResults: true, error: null });
    try {
      const page = await getResultsHistoryApi({
        limit: RESULTS_PAGE_SIZE,
        offset: resultsOffset,
      });

      const merged = [...results];
      for (const item of page.items) {
        if (!merged.some((existing) => existing.roundId === item.roundId)) {
          merged.push(item);
        }
      }

      set({
        results: merged,
        resultsOffset: resultsOffset + page.items.length,
        hasMoreResults: page.pagination.hasMore,
        isLoadingMoreResults: false,
      });
    } catch (error) {
      set({
        isLoadingMoreResults: false,
        error: getSafeApiErrorMessage(error),
      });
    }
  },
  syncRound: (round) => {
    if (!round?.id) {
      return;
    }

    const normalized: GameRound = {
      ...round,
      id: round.id,
      roundNumber: round.roundNumber,
    };

    writeStoredRound(normalized);
    set((state) => ({
      currentRound: normalized,
      timer: round.timer ?? state.timer,
    }));
  },
  setTimer: (timer) => {
    const { currentRound } = get();
    const phase =
      currentRound?.phase === "result"
        ? "result"
        : timer <= 0
          ? "locked"
          : timer <= LOCK_BEFORE_END_SECONDS
            ? "locked"
            : "betting";

    set({ timer });

    if (!currentRound) {
      return;
    }

    const round = { ...currentRound, phase } satisfies GameRound;
    writeStoredRound(round);
    set({ currentRound: round });
  },
  applyWalletBalanceFromBackend: (balance) => {
    if (typeof balance !== "number" || !Number.isFinite(balance)) {
      return;
    }

    set({ walletBalance: balance });
    useAuthStore.getState().applyBalanceFromBackend(balance);
  },
  applyPublishedResult: (result) => {
    set((state) => ({
      result,
      currentResult: result,
      results: [
        result,
        ...state.results.filter((item) => item.roundId !== result.roundId),
      ].slice(0, 12),
    }));
  },
  handlePublishedResult: (outcome) => {
    const { currentRound, bets } = get();
    const completedRoundId = outcome.roundId ?? currentRound?.id;

    if (!completedRoundId) {
      return;
    }

    const result: GameResult = {
      ...outcomeToGameResult(outcome, completedRoundId),
      roundNumber: outcome.roundNumber ?? currentRound?.roundNumber,
    };
    const lastOutcome = computeRoundOutcome(bets, result, completedRoundId);

    set((state) => ({
      currentRound: currentRound
        ? { ...currentRound, phase: "result" }
        : currentRound,
      result,
      currentResult: result,
      results: [
        result,
        ...state.results.filter((item) => item.roundId !== result.roundId),
      ].slice(0, 12),
      lastOutcome,
    }));

    void useAuthStore.getState().refreshUser();
  },
  setBetAmount: (amount) => {
    set({ betAmount: amount });
  },
  openColorBet: (color) => {
    set((state) => {
      if (state.activeBetType) {
        return state;
      }

      return {
        activeBetType: "color",
        selectedColor: color,
        selectedNumber: null,
      };
    });
  },
  openNumberBet: (number) => {
    set((state) => {
      if (state.activeBetType) {
        return state;
      }

      return {
        activeBetType: "number",
        selectedColor: null,
        selectedNumber: number,
      };
    });
  },
  closeBetModal: () => {
    set({
      activeBetType: null,
      selectedColor: null,
      selectedNumber: null,
    });
  },
  placeBet: async (amount) => {
    if (get().isPlacingBet) {
      throw new Error("A bet is already being placed.");
    }

    const {
      currentRound,
      activeBetType,
      selectedColor,
      selectedNumber,
      timer,
    } = get();
    if (!currentRound || !activeBetType) {
      throw new Error("No active bet to confirm.");
    }

    if (
      currentRound.phase === "locked" ||
      currentRound.phase === "result" ||
      timer <= LOCK_BEFORE_END_SECONDS
    ) {
      throw new Error("Betting is closed for this round.");
    }

    const parsedAmount = betSchema.safeParse({ amount });
    if (!parsedAmount.success) {
      throw new Error(
        parsedAmount.error.issues[0]?.message ?? "Invalid bet amount.",
      );
    }

    const validatedAmount = parsedAmount.data.amount;
    const color = activeBetType === "color" ? selectedColor : null;
    const number = activeBetType === "number" ? selectedNumber : null;
    if (activeBetType === "color" && !color) {
      throw new Error("Select a color before confirming.");
    }
    if (activeBetType === "number" && number === null) {
      throw new Error("Select a number before confirming.");
    }

    const user = useAuthStore.getState().user;
    if (!user?.id) {
      throw new Error("Please login before placing a bet.");
    }

    set({ betAmount: validatedAmount, isPlacingBet: true, error: null });
    try {
      const response = await placeBetApi({
        userId: user.id,
        type: activeBetType === "color" ? "COLOR" : "NUMBER",
        color: color ?? undefined,
        number: number ?? undefined,
        amount: validatedAmount,
        roundId: currentRound.id,
      });
      const { bet } = response;

      if (typeof response.balance === "number") {
        get().applyWalletBalanceFromBackend(response.balance);
      } else {
        await useAuthStore.getState().refreshUser();
        const refreshedBalance = useAuthStore.getState().user?.balance;
        if (typeof refreshedBalance === "number") {
          get().applyWalletBalanceFromBackend(refreshedBalance);
        }
      }

      set((state) => ({
        bets: [bet, ...state.bets],
        isPlacingBet: false,
        activeBetType: null,
        selectedColor: null,
        selectedNumber: null,
        error: null,
      }));

      return bet;
    } catch (error) {
      const message = getSafeApiErrorMessage(error);
      set({ isPlacingBet: false, error: message });
      throw new Error(message);
    }
  },
  confirmBet: async (amount) => {
    const bet = await get().placeBet(amount);

    return bet;
  },
  settleRound: async () => {
    const { currentRound, bets, lastOutcome, currentResult } = get();
    if (!currentRound) {
      return null;
    }

    if (lastOutcome && currentResult?.roundId === currentRound.id) {
      return currentResult;
    }

    try {
      const page = await getResultsHistoryApi({ limit: 5, offset: 0 });
      const results = page.items;
      const latest =
        results.find(
          (item) =>
            item.roundId === currentRound.id ||
            (item.roundNumber !== undefined &&
              item.roundNumber === currentRound.roundNumber),
        ) ?? null;
      if (!latest) {
        return null;
      }

      const result: GameResult = {
        ...latest,
        roundId: latest.roundId,
        settledAt: new Date().toISOString(),
      };
      const nextOutcome = computeRoundOutcome(bets, result, currentRound.id);

      set((state) => ({
        currentRound: { ...currentRound, phase: "result" },
        result,
        currentResult: result,
        results: [
          result,
          ...state.results.filter((item) => item.roundId !== result.roundId),
        ].slice(0, 12),
        lastOutcome: nextOutcome,
      }));

      if (nextOutcome) {
        void useAuthStore.getState().refreshUser();
      }

      return result;
    } catch (error) {
      set({ error: getSafeApiErrorMessage(error) });
      return null;
    }
  },
  startNextRound: async () => {
    try {
      const round = await getCurrentRoundApi();
      writeStoredRound(round);
      set({
        currentRound: round,
        activeBetType: null,
        selectedColor: null,
        selectedNumber: null,
        result: null,
        currentResult: null,
        lastOutcome: null,
        error: null,
      });
    } catch (error) {
      set({ error: getSafeApiErrorMessage(error) });
    }
  },
  clearOutcome: () => {
    set({ lastOutcome: null });
  },
}));
