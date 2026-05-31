import type { GameResult, GameRound } from "@/src/types/game.types";

/** Latest completed round strictly before the active round. */
export function selectLatestCompletedResult(
  results: GameResult[],
  currentRound: GameRound | null
): GameResult | null {
  if (results.length === 0 || currentRound?.roundNumber === undefined) {
    return results[0] ?? null;
  }

  const activeNumber = currentRound.roundNumber;

  return (
    results.find(
      (item) =>
        item.roundNumber !== undefined && item.roundNumber < activeNumber
    ) ?? null
  );
}
