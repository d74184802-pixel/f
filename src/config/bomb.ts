/** Matches backend BOMB_MULTIPLIER_LADDER — safe pick count → multiplier. */
export const BOMB_MULTIPLIER_LADDER = [1, 2, 3, 4, 5, 6, 7, 9] as const;
export const BOMB_TARGET_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function bombMultiplierForSafePicks(safePicks: number): number {
  if (safePicks <= 0) {
    return 0;
  }
  const index = Math.min(safePicks, BOMB_MULTIPLIER_LADDER.length) - 1;
  return BOMB_MULTIPLIER_LADDER[index] ?? 0;
}
