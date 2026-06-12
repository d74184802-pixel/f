"use client";

import clsx from "clsx";

interface BlackBombIconProps {
  className?: string;
  pulse?: boolean;
  burst?: boolean;
  muted?: boolean;
}

/** Realistic black bomb SVG with fuse — pulse idle, burst on hit. */
export function BlackBombIcon({ className, pulse = false, burst = false, muted = false }: BlackBombIconProps) {
  return (
    <span
      className={clsx(
        "relative inline-grid place-items-center",
        pulse && "black-bomb-pulse",
        burst && "black-bomb-burst",
        className,
      )}
    >
      {burst ? <span className="black-bomb-burst-ring pointer-events-none absolute inset-0 rounded-full" /> : null}
      <svg viewBox="0 0 64 64" fill="none" className="relative z-10 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id="bombBody" cx="38%" cy="32%" r="58%">
            <stop offset="0%" stopColor={muted ? "#3f3f46" : "#52525b"} />
            <stop offset="55%" stopColor={muted ? "#18181b" : "#09090b"} />
            <stop offset="100%" stopColor="#000000" />
          </radialGradient>
          <linearGradient id="bombFuse" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#78350f" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>
        <path d="M34 8c2 0 4 1 5 3s1 4-1 5" stroke="url(#bombFuse)" strokeWidth="2.5" strokeLinecap="round" />
        <circle
          cx="36"
          cy="7"
          r="3"
          fill="#f97316"
          className={clsx((pulse || burst) && "black-bomb-spark")}
        />
        <circle cx="32" cy="36" r="22" fill="url(#bombBody)" stroke={muted ? "#27272a" : "#3f3f46"} strokeWidth="1.5" />
        <ellipse cx="24" cy="28" rx="6" ry="4" fill="white" fillOpacity={muted ? 0.06 : 0.12} />
        <rect x="18" y="44" width="28" height="6" rx="2" fill="#0a0a0a" stroke="#27272a" strokeWidth="1" />
      </svg>
    </span>
  );
}
