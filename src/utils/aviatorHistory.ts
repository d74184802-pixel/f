import { AVIATOR_HISTORY_LIMIT } from "@/src/utils/aviator.constants";
import type { AviatorCrashHistoryItem, AviatorPublicCashout } from "@/src/types/aviator.types";

/** One entry per round; newest `settledAt` wins. Newest rounds first. */
export function mergeCrashHistory(...lists: AviatorCrashHistoryItem[][]): AviatorCrashHistoryItem[] {
  const byRoundId = new Map<string, AviatorCrashHistoryItem>();

  for (const list of lists) {
    for (const item of list) {
      if (!item.roundId) continue;
      const existing = byRoundId.get(item.roundId);
      if (!existing || Date.parse(item.settledAt) >= Date.parse(existing.settledAt)) {
        byRoundId.set(item.roundId, item);
      }
    }
  }

  return Array.from(byRoundId.values())
    .sort((a, b) => Date.parse(b.settledAt) - Date.parse(a.settledAt))
    .slice(0, AVIATOR_HISTORY_LIMIT);
}

export function mergeLiveCashouts(existing: AviatorPublicCashout[], incoming: AviatorPublicCashout): AviatorPublicCashout[] {
  const id = incoming.id || `${incoming.player}-${incoming.multiplier}-${incoming.winAmount}`;
  const next = [{ ...incoming, id }, ...existing.filter((item) => item.id !== id)];
  return next.slice(0, 15);
}
