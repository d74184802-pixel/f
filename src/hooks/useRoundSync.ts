"use client";

import { useEffect } from "react";
import { CURRENT_ROUND_STORAGE_KEY } from "@/src/store/useGameStore";
import { useGameStore } from "@/src/store/useGameStore";
import { normalizeGameRound } from "@/src/api/results.api";
import type { GameRound } from "@/src/types/game.types";

function parseRound(raw: string | null): GameRound | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as GameRound & { roundId?: string };
    if (!parsed?.id || !parsed?.startsAt || !parsed?.endsAt || !parsed?.phase) {
      return null;
    }

    return normalizeGameRound({
      id: parsed.roundId ?? parsed.id,
      roundId: parsed.roundId ?? parsed.id,
      roundNumber: parsed.roundNumber,
      startsAt: parsed.startsAt,
      endsAt: parsed.endsAt,
      phase: parsed.phase,
    });
  } catch {
    return null;
  }
}

export function useRoundSync(): void {
  const syncRound = useGameStore((s) => s.syncRound);

  useEffect(() => {
    syncRound(parseRound(window.localStorage.getItem(CURRENT_ROUND_STORAGE_KEY)));

    function onStorage(event: StorageEvent) {
      if (event.key !== CURRENT_ROUND_STORAGE_KEY) return;
      syncRound(parseRound(event.newValue));
    }

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [syncRound]);
}
