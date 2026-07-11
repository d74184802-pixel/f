"use client";

import { useId } from "react";
import clsx from "clsx";

interface AviatorPlaneSvgProps {
  className?: string;
  size?: number;
  spinning?: boolean;
}

/** Stylized red propeller plane — Aviator reference style. */
export function AviatorPlaneSvg({ className, size = 56, spinning = true }: AviatorPlaneSvgProps) {
  const uid = useId().replace(/:/g, "");
  const fuselageId = `aviator-fuselage-${uid}`;
  const wingId = `aviator-wing-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={clsx("drop-shadow-[0_6px_18px_rgba(239,68,68,0.55)]", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={fuselageId} x1="10" y1="40" x2="70" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FCA5A5" />
          <stop offset="0.45" stopColor="#EF4444" />
          <stop offset="1" stopColor="#DC2626" />
        </linearGradient>
        <linearGradient id={wingId} x1="20" y1="20" x2="60" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F87171" />
          <stop offset="1" stopColor="#B91C1C" />
        </linearGradient>
      </defs>

      {/* Propeller */}
      {spinning ? (
        <g className="aviator-propeller">
          <ellipse cx="18" cy="40" rx="3" ry="14" fill="#FECACA" opacity="0.85" />
          <ellipse cx="18" cy="40" rx="14" ry="3" fill="#FECACA" opacity="0.85" />
          <circle cx="18" cy="40" r="4" fill="#7F1D1D" />
        </g>
      ) : (
        <g>
          <line x1="18" y1="24" x2="18" y2="56" stroke="#FEE2E2" strokeWidth="3" strokeLinecap="round" />
          <line x1="4" y1="40" x2="32" y2="40" stroke="#FEE2E2" strokeWidth="3" strokeLinecap="round" />
          <circle cx="18" cy="40" r="4.5" fill="#7F1D1D" stroke="#450A0A" strokeWidth="0.8" />
        </g>
      )}

      {/* Tail */}
      <path d="M8 38 L18 36 L18 44 L8 44 Z" fill="#B91C1C" />
      <path d="M10 28 L20 32 L18 36 L8 34 Z" fill="#DC2626" />

      {/* Fuselage */}
      <ellipse cx="38" cy="40" rx="22" ry="9" fill={`url(#${fuselageId})`} stroke="#991B1B" strokeWidth="1" />
      <path
        d="M20 40 L34 36 L58 28 L68 24 L64 32 L40 42 L22 44 Z"
        fill={`url(#${fuselageId})`}
        stroke="#991B1B"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Top wing */}
      <path
        d="M28 32 C36 26 48 24 58 28 L54 34 C44 30 34 32 26 36 Z"
        fill={`url(#${wingId})`}
        opacity="0.95"
      />

      {/* Cockpit */}
      <ellipse cx="42" cy="36" rx="7" ry="4" fill="#1E293B" opacity="0.5" />
      <path d="M36 33 C40 30 46 30 50 33" stroke="#FEE2E2" strokeWidth="1.5" strokeLinecap="round" />

      {/* Nose highlight */}
      <circle cx="62" cy="30" r="3" fill="#FFF" opacity="0.35" />
    </svg>
  );
}
