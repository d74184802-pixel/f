export const PLINKO_MULTIPLIERS = [0.3, 0.5, 1, 1.5, 2, 3, 5] as const;
export const PLINKO_PEG_ROWS = 7;

export function plinkoBucketLeft(bucket: number): string {
  const index = Math.max(0, Math.min(bucket, PLINKO_MULTIPLIERS.length - 1));
  const slot = (index + 0.5) / PLINKO_MULTIPLIERS.length;
  return `${slot * 100}%`;
}

export function plinkoPegTop(row: number): string {
  return `${12 + row * (68 / (PLINKO_PEG_ROWS - 1))}%`;
}

export function plinkoPegLeft(row: number, peg: number): string {
  const cols = row + 3;
  const spread = Math.min(10 + row * 3.8, 36);
  const offset = peg - (cols - 1) / 2;
  return `${50 + offset * spread}%`;
}
