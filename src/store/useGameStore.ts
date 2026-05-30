import { create } from "zustand";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { betSchema } from "@/src/utils/validators";
import { placeBetApi } from "@/src/api/bet.api";
import { getCurrentRoundApi, getResultsHistoryApi } from "@/src/api/results.api";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useWalletStore } from "@/src/store/useWalletStore";
import {
  LOCK_BEFORE_END_SECONDS,
  ROUND_DURATION_SECONDS,
} from "@/src/utils/constants";
import { calculatePayout, deriveColorsFromNumber, getDisplayColorForNumber } from "@/src/utils/payout";
import type { Bet, ColorChoice, GameResult, GameRound, NumberChoice } from "@/src/types/game.types";

export type PublishedOutcome = {
  number: number;
  colors: string[];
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
  isPlacingBet: boolean;
  isLoadingResults: boolean;
  error: string | null;
  lastOutcome: "won" | "lost" | null;
  hydrateRound: () => Promise<void>;
  hydrateResults: (limit?: number) => Promise<void>;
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

export const CURRENT_ROUND_STORAGE_KEY = "bigwin-current-round";

function normalizeOutcomeColor(color: string): ColorChoice {
  const value = color.toLowerCase();
  if (value === "green" || value === "violet") {
    return value;
  }
  return "red";
}

function outcomeToGameResult(outcome: PublishedOutcome, roundId: string): GameResult {
  const number = outcome.number as NumberChoice;
  const colors =
    outcome.colors.length > 0
      ? outcome.colors.map(normalizeOutcomeColor)
      : deriveColorsFromNumber(number);

  return {
    roundId,
    number,
    colors,
    color: getDisplayColorForNumber(number),
    settledAt: new Date().toISOString(),
  };
}

function computeRoundOutcome(bets: Bet[], result: GameResult, roundId: string): "won" | "lost" | null {
  const roundBets = bets.filter((bet) => bet.roundId === roundId);
  if (roundBets.length === 0) {
    return null;
  }

  return roundBets.some((bet) => calculatePayout(bet, result).totalPayout > 0) ? "won" : "lost";
}

function readStoredRound(): GameRound | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(CURRENT_ROUND_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as GameRound;
    if (
      !parsed?.id ||
      !parsed?.startsAt ||
      !parsed?.endsAt ||
      !parsed?.phase
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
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
  isPlacingBet: false,
  isLoadingResults: false,
  error: null,
  lastOutcome: null,
  hydrateRound: async () => {
    try {
      const apiRound = await getCurrentRoundApi();
      const stored = readStoredRound();
      const endsAt = stored ? new Date(stored.endsAt).getTime() : 0;
      const round =
        stored &&
        stored.id === apiRound.id &&
        Number.isFinite(endsAt) &&
        endsAt > Date.now()
          ? stored
          : apiRound;

      writeStoredRound(round);
      set({
        currentRound: round,
        activeBetType: null,
        selectedColor: null,
        selectedNumber: null,
        result: null,
        currentResult: null,
        lastOutcome: null,
      });
    } catch (error) {
      set({ error: getSafeApiErrorMessage(error) });
    }
  },
  hydrateResults: async (limit) => {
    set({ isLoadingResults: true, error: null });
    try {
      const results = await getResultsHistoryApi(limit);
      set({
        results,
        result: results[0] ?? null,
        currentResult: results[0] ?? null,
        isLoadingResults: false,
        error: null,
      });
    } catch (error) {
      set({ isLoadingResults: false, error: getSafeApiErrorMessage(error) });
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
    set({ currentRound: normalized });
  },
  setTimer: (timer) => {
    set({ timer });
    const { currentRound } = get();
    if (!currentRound) return;
    const endsAt = new Date(Date.now() + timer * 1000).toISOString();
    const phase = timer <= LOCK_BEFORE_END_SECONDS ? "locked" : "betting";
    const round = { ...currentRound, endsAt, phase } satisfies GameRound;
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
      results: [result, ...state.results.filter((item) => item.roundId !== result.roundId)].slice(0, 12),
    }));
  },
  handlePublishedResult: (outcome) => {
    const { currentRound, bets } = get();
    if (!currentRound) {
      return;
    }

    const result: GameResult = {
      ...outcomeToGameResult(outcome, currentRound.id),
      roundNumber: currentRound.roundNumber,
    };
    const lastOutcome = computeRoundOutcome(bets, result, currentRound.id);

    set((state) => ({
      currentRound: { ...currentRound, phase: "result" },
      result,
      currentResult: result,
      results: [result, ...state.results.filter((item) => item.roundId !== result.roundId)].slice(0, 12),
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

    const { currentRound, activeBetType, selectedColor, selectedNumber, timer } = get();
    if (!currentRound || !activeBetType) {
      throw new Error("No active bet to confirm.");
    }

    if (currentRound.phase === "locked" || currentRound.phase === "result" || timer <= LOCK_BEFORE_END_SECONDS) {
      throw new Error("Betting is closed for this round.");
    }

    const parsedAmount = betSchema.safeParse({ amount });
    if (!parsedAmount.success) {
      throw new Error(parsedAmount.error.issues[0]?.message ?? "Invalid bet amount.");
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
      const results = await getResultsHistoryApi(5);
      const latest =
        results.find((item) => item.roundId === currentRound.id) ?? results[0] ?? null;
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
        results: [result, ...state.results.filter((item) => item.roundId !== result.roundId)].slice(0, 12),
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
