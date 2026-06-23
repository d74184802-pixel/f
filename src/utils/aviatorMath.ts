/** Exponential multiplier curve used for display interpolation. */
export const AVIATOR_GROWTH_RATE = 0.000085;

export function multiplierAtElapsedMs(elapsedMs: number): number {
  const value = Math.exp(AVIATOR_GROWTH_RATE * Math.max(0, elapsedMs));
  return Math.floor(value * 100) / 100;
}

export function elapsedMsForMultiplier(target: number): number {
  if (target <= 1) return 0;
  return Math.log(target) / AVIATOR_GROWTH_RATE;
}

/** Sample crash point with house edge (~3% instant-ish crashes). */
export function sampleCrashPoint(): number {
  const r = Math.random();
  if (r < 0.03) return 1;
  const point = 0.97 / (1 - Math.min(0.985, r));
  return Math.max(1, Math.min(100, Math.floor(point * 100) / 100));
}

export function formatMultiplier(value: number): string {
  if (value >= 100) return `${value.toFixed(0)}x`;
  if (value >= 10) return `${value.toFixed(2)}x`;
  return `${value.toFixed(2)}x`;
}

/** HUD display — always 2 decimals below 100 for live ticks. */
export function formatLiveMultiplier(value: number): string {
  if (!Number.isFinite(value) || value < 1) return "1.00";
  if (value >= 100) return value.toFixed(1);
  return (Math.floor(value * 100) / 100).toFixed(2);
}

export function multiplierHudTone(multiplier: number): "low" | "mid" | "high" | "extreme" {
  if (multiplier >= 10) return "extreme";
  if (multiplier >= 5) return "high";
  if (multiplier >= 2) return "mid";
  return "low";
}
