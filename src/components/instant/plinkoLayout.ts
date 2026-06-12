export const PLINKO_MULTIPLIERS = [0.3, 0.5, 1, 1.5, 2, 3, 5] as const;
export const PLINKO_PEG_ROWS = 7;

export function plinkoBucketLeft(bucket: number): string {
  const index = Math.max(0, Math.min(bucket, PLINKO_MULTIPLIERS.length - 1));
  return `${8 + index * (84 / (PLINKO_MULTIPLIERS.length - 1))}%`;
}

export function plinkoPegTop(row: number): string {
  return `${14 + row * 10}%`;
}

export function plinkoPegLeft(row: number, peg: number): string {
  const cols = row + 3;
  const spread = Math.min(11 + row * 4.2, 38);
  const offset = peg - (cols - 1) / 2;
  return `${50 + offset * spread}%`;
}
