"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { AviatorPlaneSvg } from "@/src/components/aviator/AviatorPlaneSvg";

export type PlanePose = {
  x: number;
  y: number;
  angleDeg: number;
  alpha: number;
  scale: number;
  visible: boolean;
};

interface AviatorPlaneLayerProps {
  poseRef: MutableRefObject<PlanePose>;
  isFlying: boolean;
  isBetting: boolean;
  isCrashed: boolean;
}

/** Applies pose from ref every frame — smoothing is done upstream. */
export function AviatorPlaneLayer({ poseRef, isFlying, isBetting, isCrashed }: AviatorPlaneLayerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    const tick = () => {
      const el = rootRef.current;
      const trail = trailRef.current;
      const inner = innerRef.current;
      const pose = poseRef.current;

      if (el) {
        el.style.display = pose.visible ? "block" : "none";
        el.style.left = `${pose.x}px`;
        el.style.top = `${pose.y}px`;
        el.style.opacity = String(pose.alpha);
        el.style.transform = `translate3d(-44%, -50%, 0) rotate(${pose.angleDeg}deg) scale(${pose.scale})`;
      }

      if (trail) {
        const showTrail = pose.visible && isFlying && !isCrashed;
        trail.style.display = showTrail ? "block" : "none";
        trail.style.left = `${pose.x}px`;
        trail.style.top = `${pose.y}px`;
        trail.style.opacity = String(Math.min(1, pose.alpha * 0.85));
        trail.style.transform = `translate3d(-80%, -40%, 0) rotate(${pose.angleDeg}deg)`;
      }

      if (inner) {
        inner.style.transform = isBetting && !isCrashed ? "translateY(0)" : "translateY(0)";
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [poseRef, isFlying, isBetting, isCrashed]);

  return (
    <>
      <div
        ref={trailRef}
        className="pointer-events-none absolute z-[5] h-4 w-24 rounded-full bg-gradient-to-r from-red-500/70 via-orange-400/25 to-transparent blur-lg transition-opacity duration-150"
        style={{ willChange: "transform, opacity" }}
        aria-hidden
      />
      <div
        ref={rootRef}
        className="pointer-events-none absolute z-20"
        style={{ willChange: "transform, left, top" }}
        aria-hidden
      >
        <div
          ref={innerRef}
          className={isBetting && !isFlying && !isCrashed ? "aviator-plane-idle-wrap" : undefined}
        >
          <AviatorPlaneSvg size={76} spinning={isFlying || isBetting} />
        </div>
      </div>
    </>
  );
}
