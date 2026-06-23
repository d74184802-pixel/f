/** Canvas layout + curve mapping for the Aviator flight graph. */

export const AVIATOR_GRAPH_PAD = 28;
export const AVIATOR_GRAPH_CURVE_POWER = 2.65;

export type GraphPoint = { x: number; y: number };

/** Scales padding with canvas size so the origin stays aligned on all screens. */
export function getGraphPad(width: number, height: number): number {
  const base = Math.min(width, height);
  return Math.max(10, Math.min(AVIATOR_GRAPH_PAD, Math.round(base * 0.085)));
}

export function graphOrigin(width: number, height: number, pad = getGraphPad(width, height)): GraphPoint {
  return { x: pad, y: height - pad };
}

export function multiplierToCurveProgress(multiplier: number, cap = 12): number {
  if (multiplier <= 1) return 0;
  const clamped = Math.min(multiplier, cap);
  return Math.min(1, Math.log(clamped) / Math.log(cap));
}

const CURVE_CAP_STEPS = [12, 18, 26, 38, 55, 75, 100] as const;

/** Dynamic horizontal cap so the curve keeps climbing past 12x–13x. */
export function getCurveCapForMultiplier(multiplier: number): number {
  const m = Math.max(1.01, multiplier);
  for (const cap of CURVE_CAP_STEPS) {
    if (multiplierToCurveProgress(m, cap) < 0.84) {
      return cap;
    }
  }
  return 100;
}

/** Pan the graph upward so the plane stays in the upper viewport band. */
export function computeViewOffsetY(tipY: number, height: number, pad: number): number {
  const innerH = Math.max(1, height - pad * 2);
  const comfortY = pad + innerH * 0.24;
  return Math.max(0, comfortY - tipY);
}

export function curvePointAt(
  t: number,
  width: number,
  height: number,
  pad = getGraphPad(width, height),
): GraphPoint {
  const clamped = Math.max(0, Math.min(1, t));
  const innerW = Math.max(1, width - pad * 2);
  const innerH = Math.max(1, height - pad * 2);
  const x = pad + clamped * innerW;
  const eased = (Math.exp(AVIATOR_GRAPH_CURVE_POWER * clamped) - 1) / (Math.exp(AVIATOR_GRAPH_CURVE_POWER) - 1);
  const y = height - pad - eased * innerH;
  return { x, y };
}

export const AVIATOR_CURVE_STEPS = 128;

export function buildCurveSamples(
  progress: number,
  width: number,
  height: number,
  steps = AVIATOR_CURVE_STEPS,
): GraphPoint[] {
  const origin = graphOrigin(width, height);
  const clampedProgress = Math.max(0, Math.min(1, progress));

  if (clampedProgress <= 0) {
    const tip = curvePointAt(0.002, width, height, getGraphPad(width, height));
    return [origin, tip];
  }

  const endIndex = Math.max(3, Math.ceil(steps * clampedProgress));
  const points: GraphPoint[] = [origin];

  for (let i = 1; i <= endIndex; i += 1) {
    const linear = i / endIndex;
    const t = clampedProgress * linear * linear;
    points.push(curvePointAt(t, width, height));
  }

  return points;
}

/** Smooth stroke along sampled curve (quadratic midpoints). */
export function strokeSmoothCurve(ctx: CanvasRenderingContext2D, points: GraphPoint[]): void {
  if (points.length < 2) return;

  ctx.beginPath();
  ctx.moveTo(points[0]!.x, points[0]!.y);

  if (points.length === 2) {
    ctx.lineTo(points[1]!.x, points[1]!.y);
    ctx.stroke();
    return;
  }

  for (let i = 1; i < points.length - 1; i += 1) {
    const current = points[i]!;
    const next = points[i + 1]!;
    const midX = (current.x + next.x) / 2;
    const midY = (current.y + next.y) / 2;
    ctx.quadraticCurveTo(current.x, current.y, midX, midY);
  }

  const last = points[points.length - 1]!;
  const prev = points[points.length - 2]!;
  ctx.quadraticCurveTo(prev.x, prev.y, last.x, last.y);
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
  const prev = points[points.length - 2]!;
  ctx.quadraticCurveTo(prev.x, prev.y, last.x, last.y);
  ctx.lineTo(last.x, floorY);
  ctx.closePath();
  ctx.fill();
}

export function crashHistoryPillTone(crashPoint: number): "low" | "mid" | "high" {
  if (crashPoint >= 10) return "high";
  if (crashPoint >= 2) return "mid";
  return "low";
}
