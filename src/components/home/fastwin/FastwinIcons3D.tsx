"use client";

import { useId } from "react";
import clsx from "clsx";
import { AviatorPlaneSvg } from "@/src/components/aviator/AviatorPlaneSvg";

type IconProps = {
  className?: string;
  size?: number;
  animated?: boolean;
};

function IconShell({
  className,
  size = 44,
  children,
  gradient,
}: {
  className?: string;
  size?: number;
  children: React.ReactNode;
  gradient: string;
}) {
  return (
    <span
      className={clsx("relative inline-grid shrink-0 place-items-center rounded-full", className)}
      style={{
        width: size,
        height: size,
        background: gradient,
        boxShadow:
          "inset 0 3px 10px rgba(255,255,255,0.45), inset 0 -4px 10px rgba(0,0,0,0.18), 0 8px 18px rgba(15,23,42,0.18)",
      }}
    >
      <span
        className="pointer-events-none absolute inset-[3px] rounded-full"
        style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.35), transparent 55%)" }}
      />
      {children}
    </span>
  );
}

export function GiftIcon3D({ className, size = 44 }: IconProps) {
  return (
    <IconShell
      className={className}
      size={size}
      gradient="linear-gradient(145deg, #ffb347 0%, #ff8c1a 45%, #e86b00 100%)"
    >
      <svg viewBox="0 0 24 24" className="relative z-[1] h-[52%] w-[52%]" aria-hidden>
        <path
          d="M6 10h12v9H6z"
          fill="#fff"
          style={{ filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.2))" }}
        />
        <path d="M4 8h16v3H4z" fill="#ffe8c8" />
        <path d="M11 4h2v15h-2z" fill="#ffd28a" />
        <path
          d="M8.5 4c-1.2 0-2 .8-2 1.8 0 1.3 1.4 2.2 4.5 2.2S15.5 7.1 15.5 5.8C15.5 4.8 14.7 4 13.5 4c-.8 0-1.5.4-2 1-.5-.6-1.2-1-2-1z"
          fill="#ff6b35"
        />
      </svg>
    </IconShell>
  );
}

export function CalendarIcon3D({ className, size = 44 }: IconProps) {
  return (
    <IconShell
      className={className}
      size={size}
      gradient="linear-gradient(145deg, #5eead4 0%, #14b8a6 50%, #0d9488 100%)"
    >
      <svg viewBox="0 0 24 24" className="relative z-[1] h-[52%] w-[52%]" aria-hidden>
        <rect x="4" y="6" width="16" height="14" rx="2.5" fill="#fff" />
        <rect x="4" y="6" width="16" height="5" rx="2.5" fill="#99f6e4" />
        <rect x="7" y="3.5" width="2.5" height="4.5" rx="1.2" fill="#0f766e" />
        <rect x="14.5" y="3.5" width="2.5" height="4.5" rx="1.2" fill="#0f766e" />
        <path d="M8 14h2.2v2.2H8zm3.4 0H13v2.2h-1.6zm3.4 0h2.2v2.2H15z" fill="#14b8a6" />
      </svg>
    </IconShell>
  );
}

export function PeopleReferralIcon3D({ className, size = 52 }: IconProps) {
  return (
    <span
      className={clsx("relative inline-block shrink-0", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <span
        className="absolute bottom-0 left-0 h-[62%] w-[52%] rounded-full"
        style={{
          background: "linear-gradient(145deg, #c084fc, #7c3aed)",
          boxShadow: "0 6px 14px rgba(124,58,237,0.35)",
        }}
      />
      <span
        className="absolute bottom-0 right-0 h-[58%] w-[48%] rounded-full"
        style={{
          background: "linear-gradient(145deg, #fdba74, #f97316)",
          boxShadow: "0 6px 14px rgba(249,115,22,0.35)",
        }}
      />
      <span
        className="absolute left-1/2 top-0 h-[48%] w-[44%] -translate-x-1/2 rounded-full"
        style={{
          background: "linear-gradient(145deg, #fde047, #f59e0b)",
          boxShadow: "0 6px 14px rgba(245,158,11,0.35)",
        }}
      />
    </span>
  );
}

export function AviatorIcon3D({ className, size = 88, animated = true }: IconProps) {
  return (
    <span
      className={clsx(
        "relative mx-auto inline-flex items-center justify-center",
        animated && "home-icon-fly",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg
        className="pointer-events-none absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2"
        width={size * 0.62}
        height={size * 0.28}
        viewBox="0 0 60 18"
        fill="none"
      >
        <path
          d="M0 9 C10 5 20 5 30 9 S50 13 60 9"
          stroke="rgba(255,255,255,0.42)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M4 13 C14 11 24 11 34 13 S48 15 56 13"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <span className="relative z-[1] -translate-y-0.5 rotate-[-8deg]">
        <AviatorPlaneSvg
          size={size}
          spinning={animated}
          className="drop-shadow-[0_10px_22px_rgba(0,0,0,0.38)]"
        />
      </span>
    </span>
  );
}

export function RocketIcon3D({ className, size = 56 }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={clsx(className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="rocket-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
        <linearGradient id="rocket-nose" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="54" rx="10" ry="4" fill="rgba(0,0,0,0.12)" />
      <path d="M32 8 L42 28 L38 44 L26 44 L22 28 Z" fill="url(#rocket-body)" />
      <path d="M32 4 L36 18 L28 18 Z" fill="url(#rocket-nose)" />
      <circle cx="32" cy="30" r="5" fill="#60a5fa" stroke="#fff" strokeWidth="1.5" />
      <path d="M22 34 L14 42 L20 44 Z" fill="#fb923c" />
      <path d="M42 34 L50 42 L44 44 Z" fill="#fb923c" />
      <path d="M28 44 L32 58 L36 44 Z" fill="#fbbf24" />
    </svg>
  );
}

export function BombIcon3D({ className, size = 64, animated = true }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={clsx(animated && "home-icon-pulse", className)}
      aria-hidden
    >
      <defs>
        <radialGradient id={`${uid}-bomb-body`} cx="38%" cy="32%" r="58%">
          <stop offset="0%" stopColor="#4b5563" />
          <stop offset="45%" stopColor="#1f2937" />
          <stop offset="100%" stopColor="#030712" />
        </radialGradient>
        <linearGradient id={`${uid}-bomb-shine`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <linearGradient id={`${uid}-bomb-fuse`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>

      <ellipse cx="32" cy="54" rx="14" ry="5" fill="rgba(0,0,0,0.18)" />
      <circle cx="32" cy="36" r="22" fill={`url(#${uid}-bomb-body)`} />
      <ellipse cx="24" cy="28" rx="8" ry="10" fill={`url(#${uid}-bomb-shine)`} opacity="0.85" />
      <path
        d="M34 16 C38 10 44 8 48 12 C44 14 40 18 36 22"
        fill="none"
        stroke={`url(#${uid}-bomb-fuse)`}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g className={animated ? "home-icon-spark" : undefined}>
        <circle cx="49" cy="11" r="5" fill="#f97316" opacity="0.35" />
        <circle cx="50" cy="10" r="3" fill="#fde047" />
        <path d="M52 8 L54 6 M54 10 L56 9 M51 6 L52 4" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <rect x="28" y="12" width="8" height="5" rx="2" fill="#374151" stroke="#6b7280" strokeWidth="1" />
    </svg>
  );
}

export function ParityIcon3D({ className, size = 64, animated = true }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={clsx(animated && "home-icon-parity", className)}
      aria-hidden
    >
      <defs>
        <radialGradient id={`${uid}-ball-red`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="100%" stopColor="#dc2626" />
        </radialGradient>
        <radialGradient id={`${uid}-ball-violet`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#c4b5fd" />
          <stop offset="100%" stopColor="#7c3aed" />
        </radialGradient>
        <radialGradient id={`${uid}-ball-green`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="100%" stopColor="#16a34a" />
        </radialGradient>
      </defs>
      <circle
        cx="22"
        cy="34"
        r="12"
        fill={`url(#${uid}-ball-red)`}
        className={animated ? "home-icon-delay-1" : undefined}
        style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))" }}
      />
      <text x="22" y="38" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
        2
      </text>
      <circle
        cx="40"
        cy="28"
        r="12"
        fill={`url(#${uid}-ball-violet)`}
        style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))" }}
      />
      <path d="M40 24 L36 32 L44 30 Z" fill="#fde047" />
      <circle
        cx="40"
        cy="44"
        r="12"
        fill={`url(#${uid}-ball-green)`}
        className={animated ? "home-icon-delay-2" : undefined}
        style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))" }}
      />
      <text x="40" y="48" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
        3
      </text>
    </svg>
  );
}

export function DiceIcon3D({ className, size = 64, animated = true }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={clsx(animated && "home-icon-tumble", className)}
      aria-hidden
      style={{ transformOrigin: "50% 50%" }}
    >
      <defs>
        <linearGradient id={`${uid}-dice-top`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id={`${uid}-dice-side`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <path d="M18 28 L32 18 L46 28 L32 38 Z" fill={`url(#${uid}-dice-top)`} stroke="#fff" strokeWidth="1" />
      <path d="M18 28 L18 44 L32 54 L32 38 Z" fill={`url(#${uid}-dice-side)`} />
      <path d="M46 28 L46 44 L32 54 L32 38 Z" fill="#64748b" />
      <circle cx="26" cy="30" r="2.5" fill="#2563eb" />
      <circle cx="38" cy="30" r="2.5" fill="#2563eb" />
      <circle cx="32" cy="36" r="2.5" fill="#2563eb" />
      <circle cx="26" cy="42" r="2.5" fill="#2563eb" />
      <circle cx="38" cy="42" r="2.5" fill="#2563eb" />
      <circle cx="32" cy="48" r="2.5" fill="#2563eb" />
    </svg>
  );
}

export function PlinkoIcon3D({ className, size = 64, animated = true }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const pegs: { x: number; y: number }[] = [];
  for (let row = 0; row < 4; row += 1) {
    const count = row + 3;
    const startX = 32 - ((count - 1) * 8) / 2;
    for (let col = 0; col < count; col += 1) {
      pegs.push({ x: startX + col * 8, y: 14 + row * 8 });
    }
  }

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={clsx(animated && "home-icon-float", className)}
      aria-hidden
    >
      <defs>
        <radialGradient id={`${uid}-plinko-ball`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
      </defs>
      {pegs.map((peg, index) => (
        <circle key={index} cx={peg.x} cy={peg.y} r="2" fill="rgba(255,255,255,0.8)" />
      ))}
      <circle
        cx="32"
        cy="18"
        r="7"
        fill={`url(#${uid}-plinko-ball)`}
        className={animated ? "home-icon-plinko-ball" : undefined}
        style={{ filter: "drop-shadow(0 4px 8px rgba(245,158,11,0.5))" }}
      />
    </svg>
  );
}

export function WheelIcon3D({ className, size = 64, animated = true }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      aria-hidden
    >
      <defs>
        <radialGradient id={`${uid}-wheel-rim`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="54" rx="14" ry="4" fill="rgba(0,0,0,0.12)" />
      <g className={animated ? "home-icon-spin-slow" : undefined}>
        <circle cx="32" cy="32" r="22" fill={`url(#${uid}-wheel-rim)`} stroke="#94a3b8" strokeWidth="2" />
        <path d="M32 14 A18 18 0 0 1 50 32 L32 32 Z" fill="#fbbf24" />
        <path d="M50 32 A18 18 0 0 1 32 50 L32 32 Z" fill="#ef4444" />
        <path d="M32 50 A18 18 0 0 1 14 32 L32 32 Z" fill="#8b5cf6" />
        <path d="M14 32 A18 18 0 0 1 32 14 L32 32 Z" fill="#22c55e" />
        <path d="M41 20 A18 18 0 0 1 50 32 L32 32 Z" fill="#3b82f6" opacity="0.9" />
        <path d="M41 44 A18 18 0 0 1 50 32 L32 32 Z" fill="#f97316" opacity="0.9" />
        <circle cx="32" cy="32" r="6" fill="#fff" stroke="#94a3b8" strokeWidth="1.5" />
      </g>
      <path d="M32 8 L34 16 L30 16 Z" fill="#ef4444" />
    </svg>
  );
}

export function RouletteIcon3D({ className, size = 64, animated = true }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={clsx(animated && "home-icon-float", className)}
      aria-hidden
    >
      <defs>
        <radialGradient id={`${uid}-rim`} cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#b45309" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="16" ry="4" fill="rgba(0,0,0,0.2)" />
      <circle cx="32" cy="34" r="24" fill={`url(#${uid}-rim)`} />
      <g className={animated ? "home-icon-spin-slow" : undefined}>
        <circle cx="32" cy="34" r="18" fill="#14532d" stroke="#fef3c7" strokeWidth="1.5" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a0 = (i * 45 - 90) * (Math.PI / 180);
          const a1 = ((i + 1) * 45 - 90) * (Math.PI / 180);
          const r = 18;
          const x0 = 32 + Math.cos(a0) * r;
          const y0 = 34 + Math.sin(a0) * r;
          const x1 = 32 + Math.cos(a1) * r;
          const y1 = 34 + Math.sin(a1) * r;
          const color = i % 2 === 0 ? "#dc2626" : "#0f172a";
          return (
            <path
              key={i}
              d={`M32 34 L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z`}
              fill={i === 0 ? "#16a34a" : color}
            />
          );
        })}
        <circle cx="32" cy="34" r="5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export function AndarBaharIcon3D({ className, size = 64, animated = true }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={clsx(animated && "home-icon-deal", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={`${uid}-card`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,0.18)" />
      <g transform="translate(14 14) rotate(-18 12 18)">
        <rect width="24" height="34" rx="3" fill={`url(#${uid}-card)`} stroke="#cbd5e1" strokeWidth="1" />
        <text x="6" y="14" fontSize="10" fontWeight="900" fill="#dc2626">
          A
        </text>
        <text x="5" y="24" fontSize="12" fill="#dc2626">
          ♥
        </text>
      </g>
      <g transform="translate(28 10) rotate(8 12 18)" className={animated ? "home-icon-delay-1" : undefined}>
        <rect width="24" height="34" rx="3" fill={`url(#${uid}-card)`} stroke="#94a3b8" strokeWidth="1" />
        <text x="6" y="14" fontSize="10" fontWeight="900" fill="#0f172a">
          K
        </text>
        <text x="5" y="24" fontSize="12" fill="#0f172a">
          ♠
        </text>
      </g>
    </svg>
  );
}

export function TeenPattiIcon3D({ className, size = 64, animated = true }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={clsx(animated && "home-icon-float", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={`${uid}-tp`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="15" ry="3.5" fill="rgba(0,0,0,0.18)" />
      {[
        { x: 14, rot: -16, delay: "" },
        { x: 22, rot: 0, delay: "home-icon-delay-1" },
        { x: 30, rot: 16, delay: "home-icon-delay-2" },
      ].map((card, i) => (
        <g
          key={i}
          transform={`translate(${card.x} 12) rotate(${card.rot} 12 18)`}
          className={animated ? card.delay || undefined : undefined}
        >
          <rect width="24" height="34" rx="3" fill={`url(#${uid}-tp)`} stroke="#d97706" strokeWidth="1.2" />
          <text x="5" y="15" fontSize="9" fontWeight="900" fill={i === 1 ? "#dc2626" : "#0f172a"}>
            {["A", "K", "Q"][i]}
          </text>
          <text x="5" y="26" fontSize="11" fill={i === 1 ? "#dc2626" : "#0f172a"}>
            {["♠", "♥", "♦"][i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function HorseRacingIcon3D({ className, size = 64, animated = true }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={clsx(animated && "home-icon-bob", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={`${uid}-silk`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={`${uid}-body`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a16207" />
          <stop offset="100%" stopColor="#713f12" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="16" ry="3.5" fill="rgba(0,0,0,0.2)" />
      <path
        d="M18 40 C20 28 28 22 36 24 C44 26 48 34 46 42 L40 44 C42 36 38 30 32 30 C26 30 22 36 24 42 Z"
        fill={`url(#${uid}-body)`}
      />
      <path d="M36 24 C40 16 48 14 52 18 C48 20 44 24 40 28 Z" fill={`url(#${uid}-body)`} />
      <circle cx="50" cy="17" r="2" fill="#1c1917" />
      <path d="M28 30 L36 28 L38 36 L30 38 Z" fill={`url(#${uid}-silk)`} />
      <path d="M24 42 L20 52 M30 44 L28 54 M36 44 L38 54" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M14 38 C10 36 8 40 12 42" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function MonopolyIcon3D({ className, size = 64, animated = true }: IconProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={clsx(animated && "home-icon-float", className)}
      aria-hidden
    >
      <defs>
        <radialGradient id={`${uid}-hat`} cx="40%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <linearGradient id={`${uid}-band`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="16" ry="3.5" fill="rgba(0,0,0,0.2)" />
      <ellipse cx="32" cy="42" rx="22" ry="6" fill={`url(#${uid}-hat)`} />
      <rect x="18" y="18" width="28" height="24" rx="4" fill={`url(#${uid}-hat)`} />
      <rect x="16" y="34" width="32" height="6" rx="2" fill={`url(#${uid}-band)`} />
      <ellipse cx="32" cy="18" rx="14" ry="4" fill="#0f172a" />
      <g className={animated ? "home-icon-spin-slow" : undefined}>
        <circle cx="48" cy="16" r="7" fill="#7c3aed" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="48" y="19" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">
          $
        </text>
      </g>
    </svg>
  );
}

export function HomeNavIcon3D({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <path
        d="M6 14.5 16 6l10 8.5V26a1.5 1.5 0 0 1-1.5 1.5H7.5A1.5 1.5 0 0 1 6 26Z"
        fill={active ? "url(#nav-home-a)" : "url(#nav-home)"}
        style={{ filter: "drop-shadow(0 3px 4px rgba(37,99,235,0.35))" }}
      />
      <rect x="13" y="18" width="6" height="9" rx="1" fill="#fff" opacity="0.9" />
      <defs>
        <linearGradient id="nav-home" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id="nav-home-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function InviteNavIcon3D({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <circle cx="11" cy="12" r="5" fill={active ? "#2563eb" : "#60a5fa"} />
      <circle cx="21" cy="12" r="5" fill={active ? "#1d4ed8" : "#3b82f6"} />
      <path
        d="M5 26c0-4.5 3.5-7 6-7s6 2.5 6 7M15 26c0-4.5 3.5-7 6-7s6 2.5 6 7"
        fill={active ? "#1e40af" : "#2563eb"}
        style={{ filter: "drop-shadow(0 2px 3px rgba(37,99,235,0.3))" }}
      />
    </svg>
  );
}

export function RechargeNavIcon3D({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <rect
        x="5"
        y="9"
        width="22"
        height="16"
        rx="4"
        fill={active ? "url(#wallet-a)" : "url(#wallet)"}
        style={{ filter: "drop-shadow(0 3px 5px rgba(37,99,235,0.35))" }}
      />
      <circle cx="22" cy="17" r="3" fill="#fff" />
      <text x="20.5" y="18.5" fontSize="5" fontWeight="900" fill="#2563eb" textAnchor="middle">
        ₹
      </text>
      <defs>
        <linearGradient id="wallet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id="wallet-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function MyNavIcon3D({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <ellipse
        cx="16"
        cy="24"
        rx="9"
        ry="5"
        fill={active ? "#f97316" : "#fb923c"}
        style={{ filter: "drop-shadow(0 3px 4px rgba(249,115,22,0.35))" }}
      />
      <path d="M8 18 L16 8 L24 18 Z" fill={active ? "url(#helmet-a)" : "url(#helmet)"} />
      <rect x="10" y="16" width="12" height="3" rx="1" fill="#fdba74" />
      <defs>
        <linearGradient id="helmet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id="helmet-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function RefreshIcon3D({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={clsx("h-5 w-5", className)} aria-hidden>
      <path
        d="M12 4a8 8 0 1 1-5.66 2.34"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M4 4v4h4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
