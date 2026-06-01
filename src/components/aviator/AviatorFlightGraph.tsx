"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";
import {
  AVIATOR_GRAPH_PAD,
  buildCurveSamples,
  curvePointAt,
  fillUnderCurve,
  multiplierToCurveProgress,
  strokeSmoothCurve,
  type GraphPoint,
} from "@/src/utils/aviatorGraph";
import { expSmooth, expSmoothAngle, clampDt } from "@/src/utils/aviatorMotion";
import { AviatorPlaneLayer, type PlanePose } from "@/src/components/aviator/AviatorPlaneLayer";
import { AviatorMultiplierHud } from "@/src/components/aviator/AviatorMultiplierHud";
import type { AviatorPhase } from "@/src/types/aviator.types";

interface AviatorFlightGraphProps {
  multiplier: number;
  phase: AviatorPhase;
  className?: string;
}

type MotionState = {
  smoothMult: number;
  smoothTipX: number;
  smoothTipY: number;
  smoothAngle: number;
  smoothScale: number;
  crashProgress: number;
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
  const cx = AVIATOR_GRAPH_PAD * 0.35;
  const cy = h - AVIATOR_GRAPH_PAD * 0.25;

  for (let i = 0; i < 16; i += 1) {
    const angle = -Math.PI / 2 + (i / 15) * (Math.PI / 2.05);
    const len = Math.hypot(w, h) * 1.05;
    const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    g.addColorStop(0, "rgba(255,255,255,0.06)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = g;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    ctx.stroke();
  }
}

function drawAxisDots(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const pad = AVIATOR_GRAPH_PAD;

  for (let row = 0; row < 5; row += 1) {
    const y = pad + (row / 4) * (h - pad * 2);
    ctx.fillStyle = row === 4 ? "rgba(255,255,255,0.28)" : "rgba(56,189,248,0.4)";

    for (let col = 0; col < 9; col += 1) {
      const x = pad + (col / 8) * (w - pad * 2);
      ctx.beginPath();
      ctx.arc(x, y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPlaneGlow(ctx: CanvasRenderingContext2D, tip: GraphPoint, intensity: number): void {
  const r = 28 + intensity * 14;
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
  const tip = samples[samples.length - 1] ?? curvePointAt(0.02, w, h);
  const prev = samples.length > 1 ? samples[samples.length - 2]! : curvePointAt(0, w, h);
  const angleRad = Math.atan2(tip.y - prev.y, tip.x - prev.x);
  return { tip, angleRad, samples };
}

export function AviatorFlightGraph({ multiplier, phase, className }: AviatorFlightGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const planePoseRef = useRef<PlanePose>({ ...DEFAULT_POSE });
  const motionRef = useRef<MotionState>({
    smoothMult: 1,
    smoothTipX: 0,
    smoothTipY: 0,
    smoothAngle: -28,
    smoothScale: 1,
    crashProgress: 0,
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

      const multSpeed = flying ? 20 : crashed ? 30 : 40;
      motion.smoothMult = expSmooth(
        motion.smoothMult,
        betting ? 1 : targetMult,
        dt,
        multSpeed,
      );

      if (betting) {
        motion.crashProgress = 0;
      } else if (crashed) {
        motion.crashProgress = Math.min(1, motion.crashProgress + dt * 1.8);
      } else {
        motion.crashProgress = 0;
      }

      const cap = crashed && motion.smoothMult > 1 ? motion.smoothMult : 12;
      const progress = betting ? 0.015 : multiplierToCurveProgress(motion.smoothMult, cap);
      const { tip, angleRad, samples } = computeTipFromProgress(progress, w, h);
      const base = curvePointAt(0, w, h);
      const angleDeg = (angleRad * 180) / Math.PI - 16;

      const planeSpeed = flying ? 16 : 12;
      let targetX = tip.x;
      let targetY = tip.y;
      let targetAngle = angleDeg;
      let targetScale = 1 + Math.min(0.1, (tip.x / w) * 0.06);
      let alpha = 1;

      if (betting) {
        targetX = base.x + 10;
        targetY = base.y - 8;
        targetAngle = -26;
        targetScale = 1.06;
      } else if (crashed) {
        const t = motion.crashProgress;
        targetX = tip.x + t * 120;
        targetY = tip.y - t * 90;
        targetAngle = angleDeg - t * 38;
        targetScale = 1 - t * 0.12;
        alpha = 1 - t * 0.92;
      }

      motion.smoothTipX = expSmooth(motion.smoothTipX, targetX, dt, planeSpeed);
      motion.smoothTipY = expSmooth(motion.smoothTipY, targetY, dt, planeSpeed);
      motion.smoothAngle = expSmoothAngle(motion.smoothAngle, targetAngle, dt, planeSpeed + 2);
      motion.smoothScale = expSmooth(motion.smoothScale, targetScale, dt, 10);

      planePoseRef.current = {
        x: motion.smoothTipX,
        y: motion.smoothTipY,
        angleDeg: motion.smoothAngle,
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

        const bg = ctx.createRadialGradient(w * 0.06, h * 0.98, 0, w * 0.45, h * 0.45, w);
        bg.addColorStop(0, "#16161c");
        bg.addColorStop(1, "#040405");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        drawRays(ctx, w, h);
        drawAxisDots(ctx, w, h);

        if (samples.length >= 2) {
          const areaGradient = ctx.createLinearGradient(0, h, 0, 0);
          areaGradient.addColorStop(0, "rgba(185, 28, 28, 0.58)");
          areaGradient.addColorStop(1, "rgba(239, 68, 68, 0.08)");
          ctx.fillStyle = areaGradient;
          fillUnderCurve(ctx, samples, h, base.x);

          ctx.strokeStyle = crashed ? "#FCA5A5" : "#F43F5E";
          ctx.lineWidth = 2.75;
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.shadowColor = "rgba(244, 63, 94, 0.45)";
          ctx.shadowBlur = flying ? 10 : 4;
          strokeSmoothCurve(ctx, samples);
          ctx.shadowBlur = 0;

          drawPlaneGlow(
            ctx,
            { x: motion.smoothTipX, y: motion.smoothTipY },
            flying ? 1 : 0.3,
          );
        }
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
        "relative aspect-[4/3] w-full overflow-hidden rounded-b-2xl bg-[#040405] sm:aspect-[16/10]",
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0 h-full w-full"
        aria-hidden
      />

      <AviatorPlaneLayer
        poseRef={planePoseRef}
        isFlying={isFlying}
        isBetting={isBetting}
        isCrashed={isCrashed}
      />

      <AviatorMultiplierHud targetMultiplier={multiplier} phase={phase} />
    </div>
  );
}
