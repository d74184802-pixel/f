import clsx from "clsx";
import { AviatorPlaneSvg } from "@/src/components/aviator/AviatorPlaneSvg";

type IconProps = {
  className?: string;
  size?: number;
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

export function AviatorIcon3D({ className, size = 88 }: IconProps) {
  return (
    <span
      className={clsx("relative inline-flex items-center justify-center", className)}
      style={{ width: size * 1.2, height: size }}
      aria-hidden
    >
      <svg
        className="absolute left-0 top-[58%] -translate-y-1/2"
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
          spinning={false}
          className="drop-shadow-[0_10px_22px_rgba(0,0,0,0.38)]"
        />
      </span>
    </span>
  );
}

export function RocketIcon3D({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={clsx("h-14 w-14", className)} aria-hidden>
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

export function BombIcon3D({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={clsx("h-16 w-16", className)} aria-hidden>
      <defs>
        <radialGradient id="bomb-body" cx="38%" cy="32%" r="58%">
          <stop offset="0%" stopColor="#4b5563" />
          <stop offset="45%" stopColor="#1f2937" />
          <stop offset="100%" stopColor="#030712" />
        </radialGradient>
        <linearGradient id="bomb-shine" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <linearGradient id="bomb-fuse" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>

      <ellipse cx="32" cy="54" rx="14" ry="5" fill="rgba(0,0,0,0.18)" />

      <circle cx="32" cy="36" r="22" fill="url(#bomb-body)" />
      <ellipse cx="24" cy="28" rx="8" ry="10" fill="url(#bomb-shine)" opacity="0.85" />

      <path
        d="M34 16 C38 10 44 8 48 12 C44 14 40 18 36 22"
        fill="none"
        stroke="url(#bomb-fuse)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <circle cx="49" cy="11" r="5" fill="#f97316" opacity="0.35" />
      <circle cx="50" cy="10" r="3" fill="#fde047" />
      <path d="M52 8 L54 6 M54 10 L56 9 M51 6 L52 4" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />

      <rect x="28" y="12" width="8" height="5" rx="2" fill="#374151" stroke="#6b7280" strokeWidth="1" />
    </svg>
  );
}

export function ParityIcon3D({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={clsx("h-16 w-16", className)} aria-hidden>
      <defs>
        <radialGradient id="ball-red" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="100%" stopColor="#dc2626" />
        </radialGradient>
        <radialGradient id="ball-violet" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#c4b5fd" />
          <stop offset="100%" stopColor="#7c3aed" />
        </radialGradient>
        <radialGradient id="ball-green" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="100%" stopColor="#16a34a" />
        </radialGradient>
      </defs>
      <circle cx="22" cy="34" r="12" fill="url(#ball-red)" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))" }} />
      <text x="22" y="38" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">2</text>
      <circle cx="40" cy="28" r="12" fill="url(#ball-violet)" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))" }} />
      <path d="M40 24 L36 32 L44 30 Z" fill="#fde047" />
      <circle cx="40" cy="44" r="12" fill="url(#ball-green)" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))" }} />
      <text x="40" y="48" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">3</text>
    </svg>
  );
}

export function DiceIcon3D({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={clsx("h-16 w-16", className)} aria-hidden>
      <defs>
        <linearGradient id="dice-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id="dice-side" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <path d="M18 28 L32 18 L46 28 L32 38 Z" fill="url(#dice-top)" stroke="#fff" strokeWidth="1" />
      <path d="M18 28 L18 44 L32 54 L32 38 Z" fill="url(#dice-side)" />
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

export function PlinkoIcon3D({ className }: { className?: string }) {
  const pegs: { x: number; y: number }[] = [];
  for (let row = 0; row < 4; row += 1) {
    const count = row + 3;
    const startX = 32 - ((count - 1) * 8) / 2;
    for (let col = 0; col < count; col += 1) {
      pegs.push({ x: startX + col * 8, y: 14 + row * 8 });
    }
  }

  return (
    <svg viewBox="0 0 64 64" className={clsx("h-16 w-16", className)} aria-hidden>
      <defs>
        <radialGradient id="plinko-ball" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
      </defs>
      {pegs.map((peg, index) => (
        <circle key={index} cx={peg.x} cy={peg.y} r="2" fill="rgba(255,255,255,0.8)" />
      ))}
      <circle
        cx="32"
        cy="50"
        r="9"
        fill="url(#plinko-ball)"
        style={{ filter: "drop-shadow(0 4px 8px rgba(245,158,11,0.5))" }}
      />
    </svg>
  );
}

export function WheelIcon3D({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={clsx("h-16 w-16", className)} aria-hidden>
      <defs>
        <radialGradient id="wheel-rim" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="54" rx="14" ry="4" fill="rgba(0,0,0,0.12)" />
      <circle cx="32" cy="32" r="22" fill="url(#wheel-rim)" stroke="#94a3b8" strokeWidth="2" />
      <path d="M32 14 A18 18 0 0 1 50 32 L32 32 Z" fill="#fbbf24" />
      <path d="M50 32 A18 18 0 0 1 32 50 L32 32 Z" fill="#ef4444" />
      <path d="M32 50 A18 18 0 0 1 14 32 L32 32 Z" fill="#8b5cf6" />
      <path d="M14 32 A18 18 0 0 1 32 14 L32 32 Z" fill="#22c55e" />
      <path d="M41 20 A18 18 0 0 1 50 32 L32 32 Z" fill="#3b82f6" opacity="0.9" />
      <path d="M41 44 A18 18 0 0 1 50 32 L32 32 Z" fill="#f97316" opacity="0.9" />
      <circle cx="32" cy="32" r="6" fill="#fff" stroke="#94a3b8" strokeWidth="1.5" />
      <path d="M32 8 L34 16 L30 16 Z" fill="#ef4444" />
    </svg>
  );
}

function EmojiGlyph({ emoji, className, size = 64 }: IconProps & { emoji: string }) {
  return (
    <span
      className={clsx("inline-grid shrink-0 place-items-center", className)}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.66,
        lineHeight: 1,
        filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.32))",
      }}
      aria-hidden
    >
      {emoji}
    </span>
  );
}

export function RouletteIcon3D(props: IconProps) {
  return <EmojiGlyph emoji="🎡" {...props} />;
}

export function AndarBaharIcon3D(props: IconProps) {
  return <EmojiGlyph emoji="🃏" {...props} />;
}

export function TeenPattiIcon3D(props: IconProps) {
  return <EmojiGlyph emoji="🂡" {...props} />;
}

export function HorseRacingIcon3D(props: IconProps) {
  return <EmojiGlyph emoji="🐎" {...props} />;
}

export function MonopolyIcon3D(props: IconProps) {
  return <EmojiGlyph emoji="🎩" {...props} />;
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
      <path
        d="M8 18 L16 8 L24 18 Z"
        fill={active ? "url(#helmet-a)" : "url(#helmet)"}
      />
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
