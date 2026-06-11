import { Bomb, CircleDot, Dices, Gem, Rocket, RotateCw } from "lucide-react";
import type { GameArtVariant } from "@/src/config/games";
import clsx from "clsx";

interface GameCardArtProps {
  variant: GameArtVariant;
  dimmed?: boolean;
}

function Ball({ value, className, size = "md" }: { value: string | number; className?: string; size?: "sm" | "md" | "lg" }) {
  return (
    <div
      className={clsx(
        "grid place-items-center rounded-full font-black shadow-[0_4px_14px_rgba(0,0,0,0.18)] ring-2 ring-white/30",
        size === "sm" && "h-8 w-8 text-[11px]",
        size === "md" && "h-9 w-9 text-xs",
        size === "lg" && "h-11 w-11 text-sm",
        className,
      )}
    >
      {value}
    </div>
  );
}

function Tile({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div
      className={clsx(
        "grid h-7 w-7 place-items-center rounded-md border border-white/20 bg-white/15 text-[10px] font-bold text-white shadow-sm backdrop-blur-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function GameCardArt({ variant, dimmed = false }: GameCardArtProps) {
  return (
    <div className={clsx("relative h-full w-full overflow-hidden transition duration-300", dimmed && "opacity-60 saturate-[0.65]")}>
      {variant === "crash" ? (
        <div className="relative h-full w-full bg-gradient-to-br from-[#1e1145] via-[#312e81] to-[#0f172a]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(167,139,250,0.35),transparent_42%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(59,130,246,0.2),transparent_35%)]" />
          {[8, 18, 32, 48, 62, 74, 85].map((left, index) => (
            <span
              key={left}
              className="absolute rounded-full bg-white"
              style={{
                top: `${10 + index * 11}%`,
                left: `${left % 90}%`,
                width: index % 3 === 0 ? 2 : 1.5,
                height: index % 3 === 0 ? 2 : 1.5,
                opacity: 0.25 + (index % 4) * 0.15,
              }}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-indigo-950/80 to-transparent" />
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2">
            <div className="relative">
              <div className="absolute -inset-3 rounded-full bg-orange-400/25 blur-xl" />
              <Rocket className="relative h-12 w-12 -rotate-45 text-orange-300 drop-shadow-[0_8px_16px_rgba(251,146,60,0.45)]" strokeWidth={1.75} />
            </div>
          </div>
          <CircleDot className="absolute right-5 top-7 h-5 w-5 text-violet-300/80" strokeWidth={1.5} />
        </div>
      ) : null}

      {variant === "parity" ? (
        <div className="relative h-full w-full bg-gradient-to-br from-[#6d28d9] via-[#7c3aed] to-[#5b21b6]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_25%,rgba(255,255,255,0.16),transparent_48%)]" />
          <Ball value={1} className="absolute left-3 top-5 bg-white text-violet-700" />
          <Ball value={5} size="sm" className="absolute right-3 top-4 bg-violet-100 text-violet-700" />
          <Ball value={7} size="sm" className="absolute bottom-11 left-4 bg-violet-100 text-violet-700" />
          <Ball value={9} className="absolute bottom-8 right-4 bg-white text-violet-700" />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[58%]">
            <Rocket className="h-8 w-8 rotate-12 text-white/90 drop-shadow-md" strokeWidth={1.75} />
          </div>
        </div>
      ) : null}

      {variant === "bomb" ? (
        <div className="relative h-full w-full bg-gradient-to-br from-[#450a0a] via-[#7f1d1d] to-[#1c1917]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(248,113,113,0.25),transparent_50%)]" />
          <div className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-[55%] grid-cols-3 gap-1.5">
            <Tile>
              <Gem className="h-3 w-3 text-emerald-200" strokeWidth={2} />
            </Tile>
            <Tile className="bg-emerald-400/30">
              <Gem className="h-3 w-3 text-emerald-100" strokeWidth={2} />
            </Tile>
            <Tile>?</Tile>
            <Tile>?</Tile>
            <Tile className="bg-red-500/40 ring-red-300/40">
              <Bomb className="h-3.5 w-3.5 text-red-100" strokeWidth={2} />
            </Tile>
            <Tile className="bg-emerald-400/30">
              <Gem className="h-3 w-3 text-emerald-100" strokeWidth={2} />
            </Tile>
          </div>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
            <div className="relative">
              <div className="absolute -inset-4 rounded-full bg-red-500/20 blur-xl" />
              <Bomb className="relative h-10 w-10 text-red-300 drop-shadow-[0_6px_14px_rgba(239,68,68,0.45)]" strokeWidth={1.75} />
            </div>
          </div>
        </div>
      ) : null}

      {variant === "dice" ? (
        <div className="relative h-full w-full bg-gradient-to-br from-[#1e3a8a] via-[#2563eb] to-[#1d4ed8]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_25%,rgba(255,255,255,0.18),transparent_50%)]" />
          <div className="absolute left-4 top-6 grid h-11 w-11 place-items-center rounded-xl bg-white text-blue-700 shadow-lg ring-2 ring-blue-200/50">
            <span className="grid grid-cols-2 gap-1 p-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            </span>
          </div>
          <div className="absolute bottom-7 right-4 grid h-12 w-12 place-items-center rounded-xl bg-white text-blue-700 shadow-lg ring-2 ring-blue-200/50">
            <span className="grid grid-cols-2 gap-1 p-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="col-span-2 mx-auto h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            </span>
          </div>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[50%]">
            <Dices className="h-11 w-11 text-white/90 drop-shadow-md" strokeWidth={1.75} />
          </div>
        </div>
      ) : null}

      {variant === "plinko" ? (
        <div className="relative h-full w-full bg-gradient-to-br from-[#134e4a] via-[#0d9488] to-[#115e59]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.14),transparent_55%)]" />
          {[20, 35, 50, 65, 80].map((left, row) =>
            Array.from({ length: row + 3 }).map((_, col) => (
              <span
                key={`${row}-${col}`}
                className="absolute h-1.5 w-1.5 rounded-full bg-white/50"
                style={{
                  left: `${left - row * 7 + col * 14}%`,
                  top: `${18 + row * 14}%`,
                }}
              />
            )),
          )}
          <div className="absolute left-1/2 top-6 h-7 w-7 -translate-x-1/2 rounded-full bg-amber-300 shadow-[0_4px_12px_rgba(251,191,36,0.45)] ring-2 ring-amber-100/60" />
          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1">
            {["2x", "5x", "10x"].map((mult) => (
              <span
                key={mult}
                className="rounded-md bg-white/20 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-sm"
              >
                {mult}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {variant === "wheel" ? (
        <div className="relative h-full w-full bg-gradient-to-br from-[#7c2d12] via-[#ea580c] to-[#c2410c]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.16),transparent_55%)]" />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[52%]">
            <div className="relative h-20 w-20">
              <div
                className="absolute inset-0 rounded-full shadow-lg ring-4 ring-white/25"
                style={{
                  background: `conic-gradient(
                    #fbbf24 0deg 60deg,
                    #ef4444 60deg 120deg,
                    #8b5cf6 120deg 180deg,
                    #22c55e 180deg 240deg,
                    #3b82f6 240deg 300deg,
                    #f97316 300deg 360deg
                  )`,
                }}
              />
              <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-inner" />
              <RotateCw className="absolute -right-1 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-100/80" strokeWidth={2} />
            </div>
          </div>
          <div className="absolute left-1/2 top-4 -translate-x-1/2">
            <span className="block h-0 w-0 border-x-[6px] border-b-[10px] border-x-transparent border-b-amber-200 drop-shadow" />
          </div>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/5" />
    </div>
  );
}
