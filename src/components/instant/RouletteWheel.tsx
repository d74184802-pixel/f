"use client";

import clsx from "clsx";

/** European single-zero wheel order (clockwise from 0). */
export const WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14,
  31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];

export const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

const STEP = 360 / WHEEL_ORDER.length;
const SIZE = 300;
const RADIUS = SIZE / 2;

export function pocketColor(value: number): string {
  if (value === 0) return "#0f7a4f";
  return RED_NUMBERS.has(value) ? "#c81e29" : "#141821";
}

const CONIC = `conic-gradient(from ${-STEP / 2}deg, ${WHEEL_ORDER.map(
  (value, index) => `${pocketColor(value)} ${index * STEP}deg ${(index + 1) * STEP}deg`,
).join(", ")})`;

/** Thin dark radial lines that separate the pockets (frets). */
const FRETS = `repeating-conic-gradient(from ${-STEP / 2}deg, transparent 0deg ${STEP - 0.7}deg, rgba(0,0,0,0.55) ${STEP - 0.7}deg ${STEP}deg)`;

interface RouletteWheelProps {
  spin: number | null;
  isSpinning: boolean;
  isSettling: boolean;
  won?: boolean;
}

export function RouletteWheel({ spin, isSpinning, isSettling, won }: RouletteWheelProps) {
  const targetIndex = spin !== null ? WHEEL_ORDER.indexOf(spin) : 0;

  const wheelRotation = isSettling ? 360 * 6 - targetIndex * STEP : isSpinning ? 360 * 2 : 0;
  const orbitRotation = isSettling ? -360 * 11 : isSpinning ? -360 * 4 : 0;

  const wheelTransition = isSettling
    ? "transform 2.4s cubic-bezier(0.16, 0.86, 0.22, 1)"
    : isSpinning
      ? "transform 0.8s ease-in"
      : "none";
  const orbitTransition = isSettling
    ? "transform 2.4s cubic-bezier(0.16, 0.86, 0.22, 1)"
    : isSpinning
      ? "transform 0.8s ease-in"
      : "none";

  // Ball rides the outer deck while spinning, then drops into the pocket.
  const ballRadius = isSettling ? RADIUS - 34 : RADIUS - 14;
  const ballTransition = isSettling
    ? "transform 0.6s cubic-bezier(0.5, 0, 0.75, 0) 1.7s"
    : "transform 0.3s ease-out";

  return (
    <div className="relative" style={{ width: SIZE, height: SIZE }}>
      {/* Top pointer */}
      <div className="absolute left-1/2 top-[-6px] z-40 -translate-x-1/2">
        <div
          className="h-0 w-0"
          style={{
            borderLeft: "9px solid transparent",
            borderRight: "9px solid transparent",
            borderTop: "16px solid #fcd34d",
            filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.6))",
          }}
        />
      </div>

      {/* Outer bronze rim */}
      <div
        className={clsx(
          "absolute inset-0 rounded-full",
          isSettling && won && "ring-4 ring-emerald-400/70",
        )}
        style={{
          background: "conic-gradient(#8a5a1b, #fcd34d, #7c4a12, #fde68a, #9a6413, #f5c451, #8a5a1b)",
          boxShadow: "0 18px 45px rgba(0,0,0,0.55), inset 0 0 18px rgba(0,0,0,0.6)",
          padding: 12,
        }}
      >
        {/* Ball deck (static, sits between rim and pockets) */}
        <div
          className="relative h-full w-full rounded-full"
          style={{
            background: "radial-gradient(circle at 50% 42%, #3a2a15, #1c140a 72%, #0c0904)",
            boxShadow: "inset 0 3px 10px rgba(0,0,0,0.7), inset 0 -2px 6px rgba(255,255,255,0.06)",
            padding: 14,
          }}
        >
          {/* Rotating pocket ring */}
          <div
            className="relative h-full w-full rounded-full"
            style={{
              background: CONIC,
              transform: `rotate(${wheelRotation}deg)`,
              transition: wheelTransition,
              boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.4)",
            }}
          >
            {/* Fret separators */}
            <div className="absolute inset-0 rounded-full" style={{ background: FRETS }} />

            {WHEEL_ORDER.map((value, index) => (
              <span
                key={value}
                className="absolute left-1/2 top-1/2 font-bold text-white"
                style={{
                  fontSize: 10,
                  lineHeight: 1,
                  textShadow: "0 1px 1px rgba(0,0,0,0.7)",
                  transform: `rotate(${index * STEP}deg) translateY(-${RADIUS - 26}px)`,
                  transformOrigin: "0 0",
                  marginLeft: -4,
                  marginTop: -5,
                }}
              >
                {value}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Ball orbit */}
      <div
        className="pointer-events-none absolute inset-0 z-30"
        style={{ transform: `rotate(${orbitRotation}deg)`, transition: orbitTransition }}
      >
        <span
          className="absolute left-1/2 top-1/2 block rounded-full"
          style={{
            width: 12,
            height: 12,
            marginLeft: -6,
            marginTop: -6,
            transform: `translateY(-${ballRadius}px)`,
            transition: ballTransition,
            background: "radial-gradient(circle at 35% 30%, #ffffff, #cbd5e1 70%, #94a3b8)",
            boxShadow: "0 0 8px rgba(255,255,255,0.9), inset 0 -2px 3px rgba(0,0,0,0.35)",
          }}
        />
      </div>

      {/* Glossy light reflection */}
      <div
        className="pointer-events-none absolute inset-3 z-30 rounded-full"
        style={{
          background:
            "linear-gradient(150deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 30%, transparent 55%)",
        }}
      />

      {/* Center hub / turret */}
      <div className="absolute inset-0 z-20 grid place-items-center">
        <div
          className="grid place-items-center rounded-full"
          style={{
            width: SIZE * 0.32,
            height: SIZE * 0.32,
            background: "radial-gradient(circle at 40% 32%, #fef3c7, #b45309 62%, #78350f)",
            boxShadow: "0 6px 16px rgba(0,0,0,0.6), inset 0 0 10px rgba(0,0,0,0.4)",
          }}
        >
          <div
            className="grid place-items-center rounded-full"
            style={{
              width: "72%",
              height: "72%",
              background: "radial-gradient(circle at 42% 34%, #78350f, #451a03)",
              boxShadow: "inset 0 2px 6px rgba(0,0,0,0.6)",
            }}
          >
            {isSettling && spin !== null ? (
              <span
                className="grid h-11 w-11 place-items-center rounded-full text-lg font-black text-white shadow-lg ring-2 ring-white/40"
                style={{ background: pocketColor(spin) }}
              >
                {spin}
              </span>
            ) : (
              <span className="text-[11px] font-black tracking-[0.15em] text-amber-200/90">
                {isSpinning ? "•••" : "SPIN"}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
