export const PLINKO_MULTIPLIERS = [0.3, 0.5, 1, 1.5, 2, 3, 5] as const;
export const PLINKO_PEG_ROWS = 7;

export type PlinkoBucketTier = "loss" | "neutral" | "win" | "jackpot";

export function plinkoBucketTier(multiplier: number): PlinkoBucketTier {
  if (multiplier < 1) return "loss";
  if (multiplier === 1) return "neutral";
  if (multiplier >= 3) return "jackpot";
  return "win";
}

export function plinkoBucketLeft(bucket: number): string {
  const index = Math.max(0, Math.min(bucket, PLINKO_MULTIPLIERS.length - 1));
  const slot = (index + 0.5) / PLINKO_MULTIPLIERS.length;
  return `${slot * 100}%`;
}

export function plinkoPegTop(row: number): string {
  return `${8 + row * (72 / (PLINKO_PEG_ROWS - 1))}%`;
}

export function plinkoPegLeft(row: number, peg: number): string {
  const cols = row + 3;
  const maxOffset = (cols - 1) / 2;
  const offset = peg - maxOffset;
  const edgeSpread = 42;
  const step = maxOffset > 0 ? edgeSpread / maxOffset : 0;
  return `${50 + offset * step}%`;
}
