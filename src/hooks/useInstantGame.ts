"use client";

import { useCallback, useRef, useState } from "react";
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
  const animationDoneRef = useRef<(() => void) | null>(null);

  const notifyAnimationComplete = useCallback(() => {
    animationDoneRef.current?.();
    animationDoneRef.current = null;
  }, []);

  const resetRound = useCallback(() => {
    animationDoneRef.current?.();
    animationDoneRef.current = null;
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
      const startedAt = Date.now();

      try {
        const result = await playInstantGameApi(game, { amount, ...choice });
        applyBalanceFromBackend(result.balance);
        const normalized = { ...result, game: result.game || game };
        recordOrder(instantPlayToSessionOrder(game, normalized));
        setLastResult(normalized);
        setIsLoading(false);
        setIsAnimating(true);

        const elapsed = Date.now() - startedAt;
        const minPlayMs = game === "plinko" ? PLINKO_DROP_MS : 0;
        const animationMs = INSTANT_ANIMATION_MS[game];

        if (game === "roulette" || game === "monopoly") {
          // Wait until the wheel/board lands (or safety timeout) — never cut the curve short
          const safetyMs = Math.max(animationMs - elapsed, game === "monopoly" ? 4200 : 6500);
          await new Promise<void>((resolve) => {
            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              animationDoneRef.current = null;
              resolve();
            };
            animationDoneRef.current = finish;
            window.setTimeout(finish, safetyMs);
          });
        } else {
          const remaining = Math.max(minPlayMs, animationMs - elapsed);
          await sleep(remaining);
        }

        if (result.won) {
          toast.success(`Won ${formatCurrency(result.payout)}`);
        } else {
          toast("No win this round", { icon: "🎲" });
        }

        return result;
      } finally {
        setIsLoading(false);
        setIsAnimating(false);
        animationDoneRef.current = null;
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
    notifyAnimationComplete,
    /** @deprecated use resetRound */
    clearResult: resetRound,
    play,
  };
}
