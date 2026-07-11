"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { playInstantGameApi } from "@/src/api/instant.api";
import {
  playBombCashout,
  playBombExplode,
  playBombRevealSafe,
  playBombStart,
  playBombTargetTap,
  warmupBombAudio,
} from "@/src/lib/sounds/bombSounds";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useInstantOrdersStore } from "@/src/store/useInstantOrdersStore";
import { bombMultiplierForSafePicks } from "@/src/config/bomb";
import { MIN_BET_AMOUNT } from "@/src/utils/constants";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type { InstantSessionOrder } from "@/src/types/gameOrders.types";

function bombOrderFromStart(roundId: string, amount: number, targetMultiplier: number): InstantSessionOrder {
  return {
    id: roundId,
    game: "bomb",
    roundId,
    amount,
    select: `${targetMultiplier}×`,
    selectTone: "rose",
    status: "pending",
    payout: 0,
    createdAt: new Date().toISOString(),
  };
}

export type BombPhase = "idle" | "active" | "ended";

export function useBombGame() {
  const balance = useAuthStore((state) => state.user?.balance ?? 0);
  const applyBalanceFromBackend = useAuthStore((state) => state.applyBalanceFromBackend);
  const recordOrder = useInstantOrdersStore((state) => state.recordOrder);
  const updateOrder = useInstantOrdersStore((state) => state.updateOrder);
  const [amount, setAmount] = useState(MIN_BET_AMOUNT);
  const [targetMultiplier, setTargetMultiplier] = useState(3);
  const [phase, setPhase] = useState<BombPhase>("idle");
  const [roundId, setRoundId] = useState<string | null>(null);
  const [picks, setPicks] = useState<number[]>([]);
  const [safePicks, setSafePicks] = useState<number[]>([]);
  const [multiplier, setMultiplier] = useState(0);
  const [mines, setMines] = useState<number[] | null>(null);
  const [won, setWon] = useState<boolean | null>(null);
  const [payout, setPayout] = useState(0);
  const [unconfirmedTiles, setUnconfirmedTiles] = useState<number[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [bombTile, setBombTile] = useState<number | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isCashingOut, setIsCashingOut] = useState(false);
  const [roundKey, setRoundKey] = useState(0);

  const roundIdRef = useRef<string | null>(null);
  const phaseRef = useRef<BombPhase>("idle");
  const picksRef = useRef<number[]>([]);
  const safePicksRef = useRef<number[]>([]);
  const pickQueueRef = useRef<number[]>([]);
  const processingRef = useRef(false);

  useEffect(() => {
    roundIdRef.current = roundId;
  }, [roundId]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearPickQueue = useCallback(() => {
    pickQueueRef.current = [];
    processingRef.current = false;
    setIsSyncing(false);
    setUnconfirmedTiles([]);
  }, []);

  const resetRound = useCallback(() => {
    clearPickQueue();
    picksRef.current = [];
    safePicksRef.current = [];
    setPhase("idle");
    setRoundId(null);
    setPicks([]);
    setSafePicks([]);
    setMultiplier(0);
    setMines(null);
    setWon(null);
    setPayout(0);
    setBombTile(null);
    setRoundKey((key) => key + 1);
  }, [clearPickQueue]);

  const setTarget = useCallback((value: number) => {
    warmupBombAudio();
    playBombTargetTap();
    setTargetMultiplier(value);
  }, []);

  const processPickQueue = useCallback(async () => {
    if (processingRef.current) {
      return;
    }
    processingRef.current = true;
    setIsSyncing(true);

    try {
      while (pickQueueRef.current.length > 0) {
        if (phaseRef.current !== "active" || !roundIdRef.current) {
          pickQueueRef.current = [];
          break;
        }

        const tile = pickQueueRef.current[0]!;

        try {
          const result = await playInstantGameApi("bomb", {
            action: "pick",
            roundId: roundIdRef.current,
            tile,
          });

          pickQueueRef.current.shift();
          setUnconfirmedTiles((prev) => prev.filter((t) => t !== tile));

          if (typeof result.balance === "number") {
            applyBalanceFromBackend(result.balance);
          }

          if (result.status === "loss") {
            pickQueueRef.current = [];
            playBombExplode();
            const serverPicks = result.picks as number[];
            const serverMines = result.mines as number[];
            picksRef.current = serverPicks;
            safePicksRef.current = serverPicks.filter((t) => !serverMines.includes(t));
            setPicks(serverPicks);
            setSafePicks(safePicksRef.current);
            setMines(serverMines);
            setBombTile(tile);
            setMultiplier(0);
            setWon(false);
            setPayout(0);
            updateOrder(roundIdRef.current!, {
              status: "lost",
              select: `${result.multiplier ?? 0}×`,
              payout: 0,
            });
            setPhase("ended");
            break;
          }

          const serverPicks = result.picks as number[];
          const serverMines = (result.mines as number[] | undefined) ?? [];
          picksRef.current = serverPicks;
          safePicksRef.current = serverPicks.filter((t) => !serverMines.includes(t));
          setPicks(serverPicks);
          setSafePicks(safePicksRef.current);
          setMultiplier(result.multiplier as number);
        } catch (error) {
          pickQueueRef.current = [];
          picksRef.current = picksRef.current.filter((t) => t !== tile);
          safePicksRef.current = safePicksRef.current.filter((t) => t !== tile);
          setPicks(picksRef.current);
          setSafePicks(safePicksRef.current);
          setMultiplier(bombMultiplierForSafePicks(safePicksRef.current.length));
          setUnconfirmedTiles([]);
          toast.error(getSafeApiErrorMessage(error));
          break;
        }
      }
    } finally {
      processingRef.current = false;
      setIsSyncing(pickQueueRef.current.length > 0);
      if (pickQueueRef.current.length > 0) {
        void processPickQueue();
      }
    }
  }, [applyBalanceFromBackend, updateOrder]);

  const pick = useCallback(
    (tile: number) => {
      if (phaseRef.current !== "active" || !roundIdRef.current) {
        return;
      }
      if (picksRef.current.includes(tile) || pickQueueRef.current.includes(tile)) {
        return;
      }

      warmupBombAudio();
      playBombRevealSafe(safePicksRef.current.length + 1);

      picksRef.current = [...picksRef.current, tile];
      safePicksRef.current = [...safePicksRef.current, tile];

      setPicks(picksRef.current);
      setSafePicks(safePicksRef.current);
      setMultiplier(bombMultiplierForSafePicks(safePicksRef.current.length));
      setUnconfirmedTiles((prev) => [...prev, tile]);

      pickQueueRef.current.push(tile);
      void processPickQueue();
    },
    [processPickQueue],
  );

  const start = useCallback(async () => {
    warmupBombAudio();
    setIsStarting(true);
    try {
      const result = await playInstantGameApi("bomb", {
        action: "start",
        amount,
        targetMultiplier,
      });
      applyBalanceFromBackend(result.balance);
      playBombStart();
      clearPickQueue();
      const nextRoundId = result.roundId as string;
      recordOrder(bombOrderFromStart(nextRoundId, amount, targetMultiplier));
      picksRef.current = [];
      safePicksRef.current = [];
      setRoundId(nextRoundId);
      roundIdRef.current = nextRoundId;
      setPicks([]);
      setSafePicks([]);
      setMultiplier(0);
      setMines(null);
      setWon(null);
      setBombTile(null);
      setPhase("active");
      phaseRef.current = "active";
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    } finally {
      setIsStarting(false);
    }
  }, [amount, applyBalanceFromBackend, clearPickQueue, recordOrder, targetMultiplier]);

  const cashout = useCallback(async () => {
    if (!roundId || phase !== "active" || isCashingOut || isSyncing) {
      return;
    }
    warmupBombAudio();
    setIsCashingOut(true);
    try {
      const result = await playInstantGameApi("bomb", { action: "cashout", roundId });
      applyBalanceFromBackend(result.balance);
      if (result.won) {
        playBombCashout();
      }
      clearPickQueue();
      const serverPicks = result.picks as number[];
      const serverMines = result.mines as number[];
      picksRef.current = serverPicks;
      safePicksRef.current = serverPicks.filter((t) => !serverMines.includes(t));
      setPicks(serverPicks);
      setSafePicks(safePicksRef.current);
      setMines(serverMines);
      setMultiplier(result.multiplier as number);
      setWon(Boolean(result.won));
      setPayout(result.payout as number);
      updateOrder(roundId, {
        status: result.won ? "won" : "lost",
        select: `${result.multiplier as number}×`,
        payout: result.payout as number,
      });
      setPhase("ended");
      phaseRef.current = "ended";
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    } finally {
      setIsCashingOut(false);
    }
  }, [applyBalanceFromBackend, clearPickQueue, isCashingOut, isSyncing, phase, roundId, updateOrder]);

  return {
    amount,
    setAmount,
    balance,
    targetMultiplier,
    setTargetMultiplier: setTarget,
    phase,
    picks,
    safePicks,
    multiplier,
    mines,
    won,
    payout,
    unconfirmedTiles,
    isSyncing,
    bombTile,
    isStarting,
    isCashingOut,
    isLoading: isStarting || isCashingOut || isSyncing,
    roundKey,
    roundId,
    resetRound,
    start,
    pick,
    cashout,
  };
}
