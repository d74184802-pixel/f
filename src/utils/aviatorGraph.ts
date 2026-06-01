/** Canvas layout + curve mapping for the Aviator flight graph. */

export const AVIATOR_GRAPH_PAD = 28;
export const AVIATOR_GRAPH_CURVE_POWER = 2.65;

export type GraphPoint = { x: number; y: number };

export function multiplierToCurveProgress(multiplier: number, cap = 12): number {
  if (multiplier <= 1) return 0;
  const clamped = Math.min(multiplier, cap);
  return Math.min(1, Math.log(clamped) / Math.log(cap));
}

export function curvePointAt(
  t: number,
  width: number,
  height: number,
  pad = AVIATOR_GRAPH_PAD,
): GraphPoint {
  const clamped = Math.max(0, Math.min(1, t));
  const innerW = Math.max(1, width - pad * 2);
  const innerH = Math.max(1, height - pad * 2);
  const x = pad + clamped * innerW;
  const eased = (Math.exp(AVIATOR_GRAPH_CURVE_POWER * clamped) - 1) / (Math.exp(AVIATOR_GRAPH_CURVE_POWER) - 1);
  const y = height - pad - eased * innerH;
  return { x, y };
}

export const AVIATOR_CURVE_STEPS = 96;

export function buildCurveSamples(
  progress: number,
  width: number,
  height: number,
  steps = AVIATOR_CURVE_STEPS,
): GraphPoint[] {
  const clampedProgress = Math.max(0.008, Math.min(1, progress));
  const endIndex = Math.max(2, Math.ceil(steps * clampedProgress));
  const points: GraphPoint[] = [];

  for (let i = 0; i <= endIndex; i += 1) {
    const t = (i / steps) * clampedProgress;
    points.push(curvePointAt(t, width, height));
  }

  return points;
}

/** Smooth stroke along sampled curve (quadratic midpoints). */
export function strokeSmoothCurve(ctx: CanvasRenderingContext2D, points: GraphPoint[]): void {
  if (points.length < 2) return;

  ctx.beginPath();
  ctx.moveTo(points[0]!.x, points[0]!.y);

  for (let i = 1; i < points.length - 1; i += 1) {
    const current = points[i]!;
    const next = points[i + 1]!;
    const midX = (current.x + next.x) / 2;
    const midY = (current.y + next.y) / 2;
    ctx.quadraticCurveTo(current.x, current.y, midX, midY);
  }

  const last = points[points.length - 1]!;
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
}

export function fillUnderCurve(
  ctx: CanvasRenderingContext2D,
  points: GraphPoint[],
  floorY: number,
  baseX: number,
): void {
  if (points.length < 2) return;

  ctx.beginPath();
  ctx.moveTo(baseX, floorY);
  ctx.lineTo(points[0]!.x, points[0]!.y);

  for (let i = 1; i < points.length - 1; i += 1) {
    const current = points[i]!;
    const next = points[i + 1]!;
    const midX = (current.x + next.x) / 2;
    const midY = (current.y + next.y) / 2;
    ctx.quadraticCurveTo(current.x, current.y, midX, midY);
  }

  const last = points[points.length - 1]!;
  ctx.lineTo(last.x, last.y);
  ctx.lineTo(last.x, floorY);
  ctx.closePath();
  ctx.fill();
}

export function crashHistoryPillTone(crashPoint: number): "low" | "mid" | "high" {
  if (crashPoint >= 10) return "high";
  if (crashPoint >= 2) return "mid";
  return "low";
}
