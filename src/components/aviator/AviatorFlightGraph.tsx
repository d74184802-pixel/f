"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";
import {
  buildCurveSamples,
  computeViewOffsetY,
  fillUnderCurve,
  getCurveCapForMultiplier,
  getGraphPad,
  graphOrigin,
  multiplierToCurveProgress,
  strokeSmoothCurve,
  type GraphPoint,
} from "@/src/utils/aviatorGraph";
import { expSmooth, expSmoothAngle, clampDt } from "@/src/utils/aviatorMotion";
import { AviatorPlaneLayer, type PlanePose } from "@/src/components/aviator/AviatorPlaneLayer";
import { AviatorMultiplierHud } from "@/src/components/aviator/AviatorMultiplierHud";
import { AviatorBettingCountdown } from "@/src/components/aviator/AviatorBettingCountdown";
import type { AviatorPhase } from "@/src/types/aviator.types";

interface AviatorFlightGraphProps {
  multiplier: number;
  phase: AviatorPhase;
  bettingSecondsLeft?: number;
  className?: string;
}

type MotionState = {
  smoothMult: number;
  smoothTipX: number;
  smoothTipY: number;
  smoothAngle: number;
  smoothScale: number;
  crashProgress: number;
  viewOffsetY: number;
};

const DEFAULT_POSE: PlanePose = {
  x: 0,
  y: 0,
  angleDeg: -28,
  alpha: 1,
  scale: 1,
  visible: false,
};

function drawRays(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const origin = graphOrigin(w, h);
  const cx = origin.x;
  const cy = origin.y;

  for (let i = 0; i < 24; i += 1) {
    const angle = -Math.PI / 2 + (i / 23) * (Math.PI / 2.02);
    const len = Math.hypot(w, h) * 1.1;
    const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    g.addColorStop(0, "rgba(255,255,255,0.09)");
    g.addColorStop(0.35, "rgba(255,255,255,0.03)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = g;
    ctx.lineWidth = i % 3 === 0 ? 1.25 : 0.75;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    ctx.stroke();
  }
}

function drawAxes(ctx: CanvasRenderingContext2D, w: number, h: number, pad: number): void {
  const origin = graphOrigin(w, h, pad);

  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(origin.x, pad * 0.65);
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(w - pad * 0.35, origin.y);
  ctx.stroke();
}

function drawAxisDots(ctx: CanvasRenderingContext2D, w: number, h: number, pad: number): void {
  const dotR = Math.max(1, Math.min(1.6, pad * 0.05));
  const origin = graphOrigin(w, h, pad);

  for (let row = 0; row < 5; row += 1) {
    const y = pad + (row / 4) * (h - pad * 2);
    ctx.fillStyle = row === 4 ? "rgba(255,255,255,0.28)" : "rgba(56,189,248,0.4)";

    for (let col = 0; col < 9; col += 1) {
      const x = pad + (col / 8) * (w - pad * 2);
      if (row === 4 && col === 0) continue;
      ctx.beginPath();
      ctx.arc(x, y, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.beginPath();
  ctx.arc(origin.x, origin.y, Math.max(2.2, pad * 0.11), 0, Math.PI * 2);
  ctx.fill();
}

function drawPlaneGlow(
  ctx: CanvasRenderingContext2D,
  tip: GraphPoint,
  intensity: number,
  scale: number,
): void {
  const r = (22 + intensity * 12) * scale;
  const glow = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, r);
  glow.addColorStop(0, `rgba(251, 113, 133, ${0.35 + intensity * 0.15})`);
  glow.addColorStop(0.5, "rgba(239, 68, 68, 0.12)");
  glow.addColorStop(1, "rgba(239, 68, 68, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, r, 0, Math.PI * 2);
  ctx.fill();
}

function computeTipFromProgress(
  progress: number,
  w: number,
  h: number,
): { tip: GraphPoint; angleRad: number; samples: GraphPoint[] } {
  const samples = buildCurveSamples(progress, w, h);
  const tip = samples[samples.length - 1] ?? graphOrigin(w, h);
  const prev = samples.length > 1 ? samples[samples.length - 2]! : graphOrigin(w, h);
  const angleRad = Math.atan2(tip.y - prev.y, tip.x - prev.x);
  return { tip, angleRad, samples };
}

export function AviatorFlightGraph({
  multiplier,
  phase,
  bettingSecondsLeft = 0,
  className,
}: AviatorFlightGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const planePoseRef = useRef<PlanePose>({ ...DEFAULT_POSE });
  const planeSizeRef = useRef(56);
  const motionRef = useRef<MotionState>({
    smoothMult: 1,
    smoothTipX: 0,
    smoothTipY: 0,
    smoothAngle: -28,
    smoothScale: 1,
    crashProgress: 0,
    viewOffsetY: 0,
  });
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const lastTsRef = useRef(0);
  const targetMultRef = useRef(multiplier);
  const phaseRef = useRef(phase);

  const isFlying = phase === "flying";
  const isCrashed = phase === "crashed";
  const isBetting = phase === "betting" || phase === "cooldown";

  targetMultRef.current = multiplier;
  phaseRef.current = phase;

  useEffect(() => {
    if (phase === "betting") {
      motionRef.current = {
        smoothMult: 1,
        smoothTipX: 0,
        smoothTipY: 0,
        smoothAngle: -28,
        smoothScale: 1,
        crashProgress: 0,
        viewOffsetY: 0,
      };
    }
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let frame = 0;

    const loop = (ts: number) => {
      const last = lastTsRef.current || ts;
      const dt = clampDt((ts - last) / 1000);
      lastTsRef.current = ts;

      const rect = container.getBoundingClientRect();
      const w = Math.floor(rect.width);
      const h = Math.floor(rect.height);

      if (w < 10 || h < 10) {
        frame = requestAnimationFrame(loop);
        return;
      }

      const phaseNow = phaseRef.current;
      const targetMult = targetMultRef.current;
      const flying = phaseNow === "flying";
      const crashed = phaseNow === "crashed";
      const betting = phaseNow === "betting" || phaseNow === "cooldown";
      const motion = motionRef.current;

      const multSpeed = flying ? 32 : crashed ? 30 : 40;
      motion.smoothMult = expSmooth(
        motion.smoothMult,
        betting ? 1 : targetMult,
        dt,
        multSpeed,
      );

      if (betting) {
        motion.crashProgress = 0;
        motion.viewOffsetY = expSmooth(motion.viewOffsetY, 0, dt, 10);
      } else if (crashed) {
        motion.crashProgress = Math.min(1, motion.crashProgress + dt * 1.8);
        motion.viewOffsetY = expSmooth(motion.viewOffsetY, 0, dt, 5);
      } else {
        motion.crashProgress = 0;
      }

      const pad = getGraphPad(w, h);
      const uiScale = Math.max(0.75, Math.min(1.15, Math.min(w, h) / 280));
      planeSizeRef.current = Math.round(Math.max(42, Math.min(78, Math.min(w, h) * 0.17)));

      const curveCap =
        crashed && motion.smoothMult > 1
          ? Math.max(getCurveCapForMultiplier(motion.smoothMult), motion.smoothMult)
          : getCurveCapForMultiplier(Math.max(motion.smoothMult, targetMult));
      const progress = betting ? 0 : multiplierToCurveProgress(motion.smoothMult, curveCap);
      const { tip, angleRad, samples } = computeTipFromProgress(progress, w, h);
      const base = graphOrigin(w, h, pad);
      const angleDeg = (angleRad * 180) / Math.PI - 16;

      const targetViewOffset = betting ? 0 : computeViewOffsetY(tip.y, h, pad);
      motion.viewOffsetY = expSmooth(motion.viewOffsetY, targetViewOffset, dt, flying ? 11 : 7);

      const planeSpeed = flying ? 28 : 14;
      let targetX = tip.x;
      let targetY = tip.y;
      let targetAngle = angleDeg;
      let targetScale = 1 + Math.min(0.1, (tip.x / w) * 0.06);
      let alpha = 1;

      if (betting) {
        targetX = base.x + pad * 0.2;
        targetY = base.y - pad * 0.14;
        targetAngle = -26;
        targetScale = 1.04;
      } else if (crashed) {
        const t = motion.crashProgress;
        targetX = tip.x + t * 120;
        targetY = tip.y - t * 90;
        targetAngle = angleDeg - t * 38;
        targetScale = 1 - t * 0.12;
        alpha = 1 - t * 0.92;
      }

      if (flying) {
        motion.smoothTipX = expSmooth(motion.smoothTipX, targetX, dt, planeSpeed);
        motion.smoothTipY = expSmooth(motion.smoothTipY, targetY, dt, planeSpeed);
        motion.smoothAngle = expSmoothAngle(motion.smoothAngle, targetAngle, dt, planeSpeed + 4);
      } else {
        motion.smoothTipX = expSmooth(motion.smoothTipX, targetX, dt, planeSpeed);
        motion.smoothTipY = expSmooth(motion.smoothTipY, targetY, dt, planeSpeed);
        motion.smoothAngle = expSmoothAngle(motion.smoothAngle, targetAngle, dt, planeSpeed + 2);
      }
      motion.smoothScale = expSmooth(motion.smoothScale, targetScale, dt, 12);

      planePoseRef.current = {
        x: flying ? tip.x : motion.smoothTipX,
        y: (flying ? tip.y : motion.smoothTipY) + motion.viewOffsetY,
        angleDeg: flying ? angleDeg : motion.smoothAngle,
        alpha,
        scale: motion.smoothScale,
        visible: !crashed || motion.crashProgress < 0.96,
      };

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (sizeRef.current.w !== w || sizeRef.current.h !== h || sizeRef.current.dpr !== dpr) {
        sizeRef.current = { w, h, dpr };
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        const bg = ctx.createRadialGradient(base.x, base.y + motion.viewOffsetY, 0, w * 0.5, h * 0.5 + motion.viewOffsetY, w * 1.1);
        bg.addColorStop(0, "#1e1e2a");
        bg.addColorStop(0.45, "#12121a");
        bg.addColorStop(1, "#08080c");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.translate(0, motion.viewOffsetY);

        drawRays(ctx, w, h);
        drawAxes(ctx, w, h, pad);
        drawAxisDots(ctx, w, h, pad);

        if (samples.length >= 2) {
          const areaGradient = ctx.createLinearGradient(0, h, 0, 0);
          areaGradient.addColorStop(0, "rgba(185, 28, 28, 0.62)");
          areaGradient.addColorStop(0.45, "rgba(239, 68, 68, 0.22)");
          areaGradient.addColorStop(1, "rgba(239, 68, 68, 0.06)");
          ctx.fillStyle = areaGradient;
          fillUnderCurve(ctx, samples, base.y, base.x);

          ctx.strokeStyle = crashed ? "#FCA5A5" : flying ? "#FB7185" : "#F43F5E";
          ctx.lineWidth = Math.max(2, 2.85 * uiScale);
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.shadowColor = flying ? "rgba(251, 113, 133, 0.55)" : "rgba(244, 63, 94, 0.45)";
          ctx.shadowBlur = flying ? 14 * uiScale : 4 * uiScale;
          strokeSmoothCurve(ctx, samples);
          ctx.shadowBlur = 0;

          drawPlaneGlow(ctx, tip, flying ? 1 : 0.3, uiScale);
        }

        ctx.restore();
      }

      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      ref={containerRef}
      className={clsx(
        "relative w-full overflow-hidden bg-[#030304]",
        className ?? "h-full min-h-0",
      )}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0 h-full w-full"
        aria-hidden
      />

      <AviatorPlaneLayer
        poseRef={planePoseRef}
        sizeRef={planeSizeRef}
        isFlying={isFlying}
        isBetting={isBetting}
        isCrashed={isCrashed}
      />

      <AviatorBettingCountdown phase={phase} secondsLeft={bettingSecondsLeft} />
      <AviatorMultiplierHud targetMultiplier={multiplier} phase={phase} />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.45)_100%)]"
      />
    </div>
  );
}
