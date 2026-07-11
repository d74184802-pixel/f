"use client";

import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { playInstantGameApi } from "@/src/api/instant.api";
import { INSTANT_ANIMATION_MS, PLINKO_DROP_MS, sleep } from "@/src/components/instant/instantAnimations";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useInstantOrdersStore } from "@/src/store/useInstantOrdersStore";
import type { InstantGameId, InstantPlayResponse } from "@/src/types/instant.types";
import { instantPlayToSessionOrder } from "@/src/utils/instantOrderRows";
import { MIN_BET_AMOUNT } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";

export function useInstantGame(game: InstantGameId) {
  const balance = useAuthStore((state) => state.user?.balance ?? 0);
  const applyBalanceFromBackend = useAuthStore((state) => state.applyBalanceFromBackend);
  const recordOrder = useInstantOrdersStore((state) => state.recordOrder);
  const [amount, setAmount] = useState(MIN_BET_AMOUNT);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [lastResult, setLastResult] = useState<InstantPlayResponse | null>(null);
  const [roundKey, setRoundKey] = useState(0);

  const resetRound = useCallback(() => {
    setLastResult(null);
    setIsLoading(false);
    setIsAnimating(false);
    setRoundKey((key) => key + 1);
  }, []);

  const play = useCallback(
    async (choice: Record<string, unknown>) => {
      setIsLoading(true);
      setIsAnimating(false);
      setLastResult(null);
      setRoundKey((key) => key + 1);
      const startedAt = Date.now();

      try {
        const result = await playInstantGameApi(game, { amount, ...choice });
        applyBalanceFromBackend(result.balance);
        recordOrder(instantPlayToSessionOrder(game, result));
        setLastResult(result);
        setIsLoading(false);
        setIsAnimating(true);

        const elapsed = Date.now() - startedAt;
        const minPlayMs = game === "plinko" ? PLINKO_DROP_MS : 0;
        const remaining = Math.max(minPlayMs, INSTANT_ANIMATION_MS[game] - elapsed);
        await sleep(remaining);

        if (result.won) {
          toast.success(`Won ${formatCurrency(result.payout)}`);
        } else {
          toast("No win this round", { icon: "🎲" });
        }

        return result;
      } finally {
        setIsLoading(false);
        setIsAnimating(false);
      }
    },
    [amount, applyBalanceFromBackend, game, recordOrder],
  );

  return {
    amount,
    setAmount,
    balance,
    isLoading,
    isAnimating,
    isPlaying: isLoading || isAnimating,
    lastResult,
    roundKey,
    resetRound,
    /** @deprecated use resetRound */
    clearResult: resetRound,
    play,
  };
}
