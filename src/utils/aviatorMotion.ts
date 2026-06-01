/** Frame-rate independent smoothing for Aviator visuals. */

export function expSmooth(current: number, target: number, dtSec: number, speed = 12): number {
  if (dtSec <= 0) return target;
  const t = 1 - Math.exp(-speed * dtSec);
  return current + (target - current) * t;
}

export function expSmoothAngle(currentDeg: number, targetDeg: number, dtSec: number, speed = 14): number {
  let diff = targetDeg - currentDeg;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  const t = 1 - Math.exp(-speed * dtSec);
  return currentDeg + diff * t;
}

export function clampDt(dtSec: number, max = 0.05): number {
  return Math.min(max, Math.max(0, dtSec));
}
