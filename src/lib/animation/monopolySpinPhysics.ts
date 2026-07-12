/**
 * Monopoly board spin: accelerate → cruise (wait for API) → constant decelerate → stop on tile.
 */

export type MonopolySpinPhase = "idle" | "accelerating" | "cruising" | "decelerating" | "complete";

export interface MonopolySpinFrame {
  deg: number;
  omega: number;
  phase: MonopolySpinPhase;
  progress: number;
}

export interface MonopolySpinCallbacks {
  onUpdate: (frame: MonopolySpinFrame) => void;
  onComplete?: () => void;
}

export interface MonopolySpinController {
  spinWaiting: (callbacks: MonopolySpinCallbacks) => () => void;
  spinTo: (targetIndex: number, callbacks: MonopolySpinCallbacks) => () => void;
  stop: () => void;
  pause: () => void;
  getFrame: () => MonopolySpinFrame;
  /** Force resting angle (e.g. after complete, keep pointer aligned). */
  setDeg: (deg: number) => void;
}

interface DecelPlan {
  startDeg: number;
  targetDeg: number;
  omega0: number;
  alpha: number;
  durationSec: number;
  startedAt: number;
  targetIndex: number;
}

export const MONOPOLY_SEGMENT_COUNT = 8;
const ACCEL_MS = 380;
const CRUISE_OMEGA = 780; // deg/sec
const HANDOFF_MIN_TURNS = 3.2;
const HANDOFF_MAX_TURNS = 4.6;
const FRESH_MIN_TURNS = 4;
const FRESH_MAX_TURNS = 5.5;
const MAX_DELTA_MS = 34;

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

/**
 * Rotation that parks `targetIndex` under the top pointer.
 * Board paints segment i centered at i * (360/N); positive CSS rotate is clockwise.
 */
export function monopolyTargetRotation(
  startDeg: number,
  targetIndex: number,
  minTurns: number,
  segmentCount = MONOPOLY_SEGMENT_COUNT,
): number {
  const slice = 360 / segmentCount;
  const index = ((targetIndex % segmentCount) + segmentCount) % segmentCount;
  const desiredMod = normalizeDeg(-index * slice);
  const startMod = normalizeDeg(startDeg);
  let delta = desiredMod - startMod;
  if (delta <= 0) delta += 360;
  const extra = Math.ceil(minTurns) * 360;
  return startDeg + delta + extra;
}

/** Absolute resting angle with segment under the pointer (no extra turns). */
export function monopolyRestingRotation(
  targetIndex: number,
  segmentCount = MONOPOLY_SEGMENT_COUNT,
): number {
  const slice = 360 / segmentCount;
  const index = ((targetIndex % segmentCount) + segmentCount) % segmentCount;
  return normalizeDeg(-index * slice);
}

function buildConstantDecel(startDeg: number, targetDeg: number, omega0: number): {
  alpha: number;
  durationSec: number;
} {
  const distance = Math.max(1, targetDeg - startDeg);
  const w0 = Math.max(40, Math.abs(omega0));
  const alpha = (w0 * w0) / (2 * distance);
  const durationSec = w0 / alpha;
  return { alpha, durationSec };
}

export function createMonopolySpinController(): MonopolySpinController {
  let raf = 0;
  let phase: MonopolySpinPhase = "idle";
  let deg = 0;
  let omega = 0;
  let startedAt = 0;
  let lastTs = 0;
  let decel: DecelPlan | null = null;
  let callbacks: MonopolySpinCallbacks | null = null;
  let running = false;

  const emit = (progress = 0) => {
    callbacks?.onUpdate({ deg, omega, phase, progress });
  };

  const clearRaf = () => {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const finish = () => {
    clearRaf();
    running = false;
    phase = "complete";
    omega = 0;
    if (decel) deg = decel.targetDeg;
    emit(1);
    const done = callbacks?.onComplete;
    callbacks = null;
    decel = null;
    done?.();
  };

  const tick = (now: number) => {
    if (!running) return;
    const dt = clamp((now - lastTs) / 1000, 0, MAX_DELTA_MS / 1000);
    lastTs = now;

    if (phase === "accelerating") {
      const t = clamp((now - startedAt) / ACCEL_MS, 0, 1);
      omega = CRUISE_OMEGA * (0.15 + 0.85 * (1 - Math.pow(1 - t, 2)));
      deg += omega * dt;
      emit(t * 0.15);
      if (t >= 1) phase = "cruising";
    } else if (phase === "cruising") {
      omega = CRUISE_OMEGA;
      deg += omega * dt;
      emit(0.2);
    } else if (phase === "decelerating" && decel) {
      const elapsed = (now - decel.startedAt) / 1000;
      const t = clamp(elapsed / decel.durationSec, 0, 1);
      const wT = Math.min(elapsed, decel.durationSec);
      omega = Math.max(0, decel.omega0 - decel.alpha * wT);
      deg = decel.startDeg + (decel.omega0 * wT - 0.5 * decel.alpha * wT * wT);
      emit(0.2 + t * 0.8);
      if (t >= 1) {
        finish();
        return;
      }
    }

    raf = requestAnimationFrame(tick);
  };

  const begin = (next: MonopolySpinCallbacks, nextPhase: MonopolySpinPhase) => {
    clearRaf();
    callbacks = next;
    running = true;
    phase = nextPhase;
    startedAt = performance.now();
    lastTs = startedAt;
    emit(0);
    raf = requestAnimationFrame(tick);
  };

  return {
    spinWaiting(next) {
      begin(next, omega > 40 ? "cruising" : "accelerating");
      return () => {
        clearRaf();
        running = false;
      };
    },

    spinTo(targetIndex, next) {
      clearRaf();
      callbacks = next;
      running = true;

      const omega0 = Math.abs(omega) > 40 ? omega : CRUISE_OMEGA;
      const fromCruise = phase === "cruising" || phase === "accelerating";
      const minTurns = fromCruise
        ? HANDOFF_MIN_TURNS + Math.random() * (HANDOFF_MAX_TURNS - HANDOFF_MIN_TURNS)
        : FRESH_MIN_TURNS + Math.random() * (FRESH_MAX_TURNS - FRESH_MIN_TURNS);

      const startDeg = deg;
      const targetDeg = monopolyTargetRotation(startDeg, targetIndex, minTurns);
      const plan = buildConstantDecel(startDeg, targetDeg, omega0);

      decel = {
        startDeg,
        targetDeg,
        omega0,
        alpha: plan.alpha,
        durationSec: plan.durationSec,
        startedAt: performance.now(),
        targetIndex,
      };

      phase = "decelerating";
      lastTs = decel.startedAt;
      emit(0.2);
      raf = requestAnimationFrame(tick);

      return () => {
        clearRaf();
        running = false;
      };
    },

    stop() {
      clearRaf();
      running = false;
      callbacks = null;
      decel = null;
      phase = "idle";
      omega = 0;
    },

    pause() {
      clearRaf();
      running = false;
      callbacks = null;
    },

    setDeg(next) {
      deg = next;
      omega = 0;
    },

    getFrame() {
      return { deg, omega, phase, progress: 0 };
    },
  };
}
