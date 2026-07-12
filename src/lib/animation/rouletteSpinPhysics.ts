/**
 * Continuous roulette spin engine.
 *
 * One velocity curve only:
 *   accelerate → cruise (while waiting for result) → constant deceleration → stop on pocket
 *
 * Constant α (ω → 0 exactly at target) avoids the exponential "crawl then snap" feel.
 */

export type RouletteSpinPhase =
  | "idle"
  | "accelerating"
  | "cruising"
  | "decelerating"
  | "complete";

export interface RouletteSpinConfig {
  segmentCount: number;
  accelMs: number;
  cruiseOmegaMin: number;
  cruiseOmegaMax: number;
  ballSpeedRatioMin: number;
  ballSpeedRatioMax: number;
  /** Rotations after result while already cruising */
  handoffMinRotations: number;
  handoffMaxRotations: number;
  /** Rotations when starting fresh with a known target */
  freshMinRotations: number;
  freshMaxRotations: number;
  ballDropStart: number;
  ballDropEnd: number;
  maxDeltaMs: number;
}

export interface RouletteSpinFrame {
  wheelDeg: number;
  ballOrbitDeg: number;
  ballRadiusT: number;
  wheelOmega: number;
  ballOmega: number;
  phase: RouletteSpinPhase;
  progress: number;
}

export interface RouletteSpinCallbacks {
  onUpdate: (frame: RouletteSpinFrame) => void;
  onPhaseChange?: (phase: RouletteSpinPhase) => void;
  onComplete?: () => void;
}

export interface RouletteSpinController {
  spinWaiting: (callbacks: RouletteSpinCallbacks) => () => void;
  spinTo: (targetIndex: number, callbacks: RouletteSpinCallbacks) => () => void;
  stop: () => void;
  getFrame: () => RouletteSpinFrame;
  isRunning: () => boolean;
}

interface DecelPlan {
  targetIndex: number;
  wheelStartDeg: number;
  wheelTargetDeg: number;
  wheelOmega0: number;
  wheelAlpha: number;
  wheelDurationSec: number;
  ballStartDeg: number;
  ballTargetDeg: number;
  ballOmega0: number;
  ballAlpha: number;
  ballDurationSec: number;
  startedAt: number;
}

const DEFAULT_CONFIG: RouletteSpinConfig = {
  segmentCount: 37,
  accelMs: 450,
  cruiseOmegaMin: 720,
  cruiseOmegaMax: 880,
  ballSpeedRatioMin: 1.4,
  ballSpeedRatioMax: 1.7,
  handoffMinRotations: 4,
  handoffMaxRotations: 6,
  freshMinRotations: 8,
  freshMaxRotations: 11,
  ballDropStart: 0.55,
  ballDropEnd: 0.92,
  maxDeltaMs: 32,
};

const INITIAL_FRAME: RouletteSpinFrame = {
  wheelDeg: 0,
  ballOrbitDeg: 0,
  ballRadiusT: 0,
  wheelOmega: 0,
  ballOmega: 0,
  phase: "idle",
  progress: 0,
};

function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/** Pocket center under the fixed top marker (matches conic from −step/2). */
export function pointerAngleForPocket(targetIndex: number, segmentCount: number): number {
  const step = 360 / segmentCount;
  return normalizeDeg(-(targetIndex * step));
}

export function computeTargetWheelAngle(
  currentDeg: number,
  targetIndex: number,
  segmentCount: number,
  fullRotations: number,
): number {
  const targetMod = pointerAngleForPocket(targetIndex, segmentCount);
  const currentMod = normalizeDeg(currentDeg);
  let delta = targetMod - currentMod;
  if (delta <= 0) delta += 360;
  return currentDeg + fullRotations * 360 + delta;
}

/**
 * Constant deceleration so ω(T)=0 and θ(T)=target.
 * T = 2D/ω₀,  α = ω₀/T  (= ω₀² / 2D)
 */
function buildConstantDecel(
  startDeg: number,
  targetDeg: number,
  omega0: number,
): { alpha: number; durationSec: number; distance: number } {
  const distance = Math.max(targetDeg - startDeg, 1);
  const speed = Math.max(Math.abs(omega0), 120);
  const durationSec = (2 * distance) / speed;
  const alpha = speed / durationSec;
  return { alpha, durationSec, distance };
}

export function createRouletteSpinController(
  config: Partial<RouletteSpinConfig> = {},
): RouletteSpinController {
  const cfg: RouletteSpinConfig = { ...DEFAULT_CONFIG, ...config };

  let frame: RouletteSpinFrame = { ...INITIAL_FRAME };
  let callbacks: RouletteSpinCallbacks | null = null;
  let rafId: number | null = null;
  let lastTime = 0;

  let mode: "idle" | "waiting" | "decel" = "idle";
  let waitStartedAt = 0;
  let cruiseWheelOmega = 0;
  let cruiseBallOmega = 0;
  let decel: DecelPlan | null = null;
  let pendingTargetIndex: number | null = null;
  let pendingCallbacks: RouletteSpinCallbacks | null = null;

  function emitUpdate(): void {
    callbacks?.onUpdate(frame);
  }

  function setPhase(next: RouletteSpinPhase): void {
    if (frame.phase === next) return;
    frame.phase = next;
    callbacks?.onPhaseChange?.(next);
  }

  function cancelRaf(): void {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function stop(): void {
    cancelRaf();
    mode = "idle";
    decel = null;
    pendingTargetIndex = null;
    pendingCallbacks = null;
    lastTime = 0;
    callbacks = null;
  }

  function beginDecel(targetIndex: number, cbs: RouletteSpinCallbacks): void {
    callbacks = cbs;

    const rotations = randomRange(cfg.handoffMinRotations, cfg.handoffMaxRotations);

    // Always decelerate from the live velocity — never invent a faster ω
    const wheelOmega0 =
      Math.abs(frame.wheelOmega) > 30 ? frame.wheelOmega : cruiseWheelOmega || cfg.cruiseOmegaMax;
    const ballOmega0 =
      Math.abs(frame.ballOmega) > 30
        ? frame.ballOmega
        : cruiseBallOmega || -cfg.cruiseOmegaMax * cfg.ballSpeedRatioMax;

    const wheelStart = frame.wheelDeg;
    const wheelTarget = computeTargetWheelAngle(
      wheelStart,
      targetIndex,
      cfg.segmentCount,
      rotations,
    );
    const wheelDecel = buildConstantDecel(wheelStart, wheelTarget, wheelOmega0);

    const ballStart = frame.ballOrbitDeg;
    const ballDurationSec = wheelDecel.durationSec;
    const ballSpeed = Math.max(Math.abs(ballOmega0), 120);
    const iBetBallDistance = 0.5 * ballSpeed * ballDurationSec;
    const ballTargetAligned =
      ballStart + Math.sign(ballOmega0 || -1) * Math.max(iBetBallDistance, 720);
    const ballAlpha = (2 * Math.abs(ballTargetAligned - ballStart)) / (ballDurationSec * ballDurationSec);

    mode = "decel";
    pendingTargetIndex = null;
    pendingCallbacks = null;
    decel = {
      targetIndex,
      wheelStartDeg: wheelStart,
      wheelTargetDeg: wheelTarget,
      wheelOmega0,
      wheelAlpha: wheelDecel.alpha,
      wheelDurationSec: wheelDecel.durationSec,
      ballStartDeg: ballStart,
      ballTargetDeg: ballTargetAligned,
      ballOmega0,
      ballAlpha,
      ballDurationSec,
      startedAt: performance.now(),
    };
  }

  function tickWaiting(now: number, dt: number): void {
    const elapsed = now - waitStartedAt;
    const accelT = clamp(elapsed / cfg.accelMs, 0, 1);
    const ramp = smoothstep(accelT);

    frame.wheelOmega = cruiseWheelOmega * ramp;
    frame.ballOmega = cruiseBallOmega * ramp;
    frame.wheelDeg += frame.wheelOmega * dt;
    frame.ballOrbitDeg += frame.ballOmega * dt;
    frame.ballRadiusT = 0;
    frame.progress = 0;
    setPhase(accelT < 1 ? "accelerating" : "cruising");

    // Result arrived during accel — wait until near cruise, then decelerate smoothly
    if (pendingTargetIndex !== null && pendingCallbacks && accelT >= 0.92) {
      beginDecel(pendingTargetIndex, pendingCallbacks);
      emitUpdate();
      return;
    }

    emitUpdate();
  }

  function tickDecel(now: number): void {
    if (!decel || !callbacks) return;

    const elapsedSec = (now - decel.startedAt) / 1000;
    const tWheel = clamp(elapsedSec / decel.wheelDurationSec, 0, 1);
    const tBall = clamp(elapsedSec / decel.ballDurationSec, 0, 1);

    // θ = θ0 + ω0 t − ½ α t² ,  ω = ω0 − α t   (sign preserved via signed omega0)
    const wSign = Math.sign(decel.wheelOmega0) || 1;
    const w0 = Math.abs(decel.wheelOmega0);
    const wT = Math.min(elapsedSec, decel.wheelDurationSec);
    frame.wheelOmega = wSign * Math.max(0, w0 - decel.wheelAlpha * wT);
    frame.wheelDeg =
      decel.wheelStartDeg +
      wSign * (w0 * wT - 0.5 * decel.wheelAlpha * wT * wT);

    const bSign = Math.sign(decel.ballOmega0) || -1;
    const b0 = Math.abs(decel.ballOmega0);
    const bT = Math.min(elapsedSec, decel.ballDurationSec);
    frame.ballOmega = bSign * Math.max(0, b0 - decel.ballAlpha * bT);
    frame.ballOrbitDeg =
      decel.ballStartDeg + bSign * (b0 * bT - 0.5 * decel.ballAlpha * bT * bT);

    // Drop ball into pocket over the last portion of the spin
    const dropT = smoothstep((tWheel - cfg.ballDropStart) / (cfg.ballDropEnd - cfg.ballDropStart));
    frame.ballRadiusT = dropT;
    frame.progress = tWheel;
    setPhase("decelerating");

    if (tWheel >= 1 && tBall >= 1) {
      frame.wheelDeg = decel.wheelTargetDeg;
      frame.ballOrbitDeg = 0;
      frame.wheelOmega = 0;
      frame.ballOmega = 0;
      frame.ballRadiusT = 1;
      frame.progress = 1;
      setPhase("complete");
      emitUpdate();
      cancelRaf();
      mode = "idle";
      const done = callbacks.onComplete;
      callbacks = null;
      decel = null;
      done?.();
      return;
    }

    emitUpdate();
  }

  function tick(now: number): void {
    if (!callbacks) return;

    const deltaMs = lastTime === 0 ? 16 : clamp(now - lastTime, 0, cfg.maxDeltaMs);
    const dt = deltaMs / 1000;
    lastTime = now;

    if (mode === "waiting") {
      tickWaiting(now, dt);
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (mode === "decel") {
      tickDecel(now);
      if (mode === "decel") {
        rafId = requestAnimationFrame(tick);
      }
      return;
    }

    cancelRaf();
  }

  function spinWaiting(cbs: RouletteSpinCallbacks): () => void {
    callbacks = cbs;
    mode = "waiting";
    decel = null;
    waitStartedAt = performance.now();
    cruiseWheelOmega = randomRange(cfg.cruiseOmegaMin, cfg.cruiseOmegaMax);
    cruiseBallOmega = -cruiseWheelOmega * randomRange(cfg.ballSpeedRatioMin, cfg.ballSpeedRatioMax);
    frame.wheelOmega = 0;
    frame.ballOmega = 0;
    frame.ballRadiusT = 0;
    frame.progress = 0;
    lastTime = 0;
    cancelRaf();
    rafId = requestAnimationFrame(tick);
    return stop;
  }

  function spinTo(targetIndex: number, cbs: RouletteSpinCallbacks): () => void {
    callbacks = cbs;

    // Fresh start with known target (no waiting cruise yet)
    if (mode === "idle") {
      cruiseWheelOmega = randomRange(cfg.cruiseOmegaMin, cfg.cruiseOmegaMax);
      cruiseBallOmega = -cruiseWheelOmega * randomRange(cfg.ballSpeedRatioMin, cfg.ballSpeedRatioMax);
      waitStartedAt = performance.now();
      mode = "waiting";
      pendingTargetIndex = targetIndex;
      pendingCallbacks = cbs;
      lastTime = 0;
      cancelRaf();
      rafId = requestAnimationFrame(tick);
      return stop;
    }

    // Still accelerating — queue decelerate until cruise is reached (no speed jump)
    if (mode === "waiting") {
      const elapsed = performance.now() - waitStartedAt;
      const accelT = clamp(elapsed / cfg.accelMs, 0, 1);
      if (accelT < 0.92) {
        pendingTargetIndex = targetIndex;
        pendingCallbacks = cbs;
        return stop;
      }
    }

    beginDecel(
      targetIndex,
      cbs,
    );

    if (rafId === null) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
    return stop;
  }

  return {
    spinWaiting,
    spinTo,
    stop,
    getFrame: () => ({ ...frame }),
    isRunning: () => rafId !== null,
  };
}

export const ROULETTE_SPIN_SEGMENT_COUNT = DEFAULT_CONFIG.segmentCount;
export const ROULETTE_SPIN_MAX_DURATION_MS = 9000;

/** @deprecated kept for callers that imported the old helper */
export function buildSpinPlan() {
  return null;
}
