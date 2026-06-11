import { Bomb, CircleDot, Dices, Gem, Rocket, RotateCw } from "lucide-react";
import type { GameArtVariant } from "@/src/config/games";
import { GAME_ART_THEMES } from "@/src/config/gameArtThemes";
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
        "grid h-7 w-7 place-items-center rounded-md border border-white/20 bg-white/20 text-[10px] font-bold text-white shadow-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function GameCardArt({ variant, dimmed = false }: GameCardArtProps) {
  const theme = GAME_ART_THEMES[variant];

  return (
    <div
      className={clsx("relative h-full w-full overflow-hidden", dimmed && "opacity-75")}
      style={{
        backgroundColor: theme.background,
        backgroundImage: theme.backgroundImage,
      }}
      aria-hidden
    >
      {variant === "crash" ? (
        <>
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
          <Rocket
            className="absolute bottom-5 left-1/2 h-12 w-12 -translate-x-1/2 text-orange-300"
            strokeWidth={1.75}
          />
          <CircleDot className="absolute right-5 top-7 h-5 w-5 text-violet-300" strokeWidth={1.5} />
        </>
      ) : null}

      {variant === "parity" ? (
        <>
          <Ball value={1} className="absolute left-3 top-5 bg-white text-violet-700" />
          <Ball value={5} size="sm" className="absolute right-3 top-4 bg-violet-100 text-violet-700" />
          <Ball value={7} size="sm" className="absolute bottom-11 left-4 bg-violet-100 text-violet-700" />
          <Ball value={9} className="absolute bottom-8 right-4 bg-white text-violet-700" />
          <Rocket
            className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-[58%] rotate-12 text-white"
            strokeWidth={1.75}
          />
        </>
      ) : null}

      {variant === "bomb" ? (
        <>
          <div className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-[55%] grid-cols-3 gap-1.5">
            <Tile>
              <Gem className="h-3 w-3 text-emerald-200" strokeWidth={2} />
            </Tile>
            <Tile className="bg-emerald-500/35">
              <Gem className="h-3 w-3 text-emerald-100" strokeWidth={2} />
            </Tile>
            <Tile>?</Tile>
            <Tile>?</Tile>
            <Tile className="bg-red-500/50">
              <Bomb className="h-3.5 w-3.5 text-red-100" strokeWidth={2} />
            </Tile>
            <Tile className="bg-emerald-500/35">
              <Gem className="h-3 w-3 text-emerald-100" strokeWidth={2} />
            </Tile>
          </div>
          <Bomb className="absolute bottom-6 left-1/2 h-10 w-10 -translate-x-1/2 text-red-300" strokeWidth={1.75} />
        </>
      ) : null}

      {variant === "dice" ? (
        <>
          <div className="absolute left-4 top-6 grid h-11 w-11 place-items-center rounded-xl bg-white shadow-lg">
            <span className="grid grid-cols-2 gap-1 p-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            </span>
          </div>
          <div className="absolute bottom-7 right-4 grid h-12 w-12 place-items-center rounded-xl bg-white shadow-lg">
            <span className="grid grid-cols-2 gap-1 p-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="col-span-2 mx-auto h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            </span>
          </div>
          <Dices className="absolute left-1/2 top-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 text-white" strokeWidth={1.75} />
        </>
      ) : null}

      {variant === "plinko" ? (
        <>
          {[20, 35, 50, 65, 80].map((left, row) =>
            Array.from({ length: row + 3 }).map((_, col) => (
              <span
                key={`${row}-${col}`}
                className="absolute h-1.5 w-1.5 rounded-full bg-white/60"
                style={{
                  left: `${left - row * 7 + col * 14}%`,
                  top: `${18 + row * 14}%`,
                }}
              />
            )),
          )}
          <div className="absolute left-1/2 top-6 h-7 w-7 -translate-x-1/2 rounded-full bg-amber-300" />
          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1">
            {["2x", "5x", "10x"].map((mult) => (
              <span key={mult} className="rounded-md bg-black/30 px-1.5 py-0.5 text-[9px] font-bold text-white">
                {mult}
              </span>
            ))}
          </div>
        </>
      ) : null}

      {variant === "wheel" ? (
        <>
          <div
            className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-[52%] rounded-full shadow-lg ring-4 ring-white/25"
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
          <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-[52%] rounded-full bg-white shadow-inner" />
          <RotateCw className="absolute right-7 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-100" strokeWidth={2} />
          <span className="absolute left-1/2 top-4 block h-0 w-0 -translate-x-1/2 border-x-[6px] border-b-[10px] border-x-transparent border-b-amber-200" />
        </>
      ) : null}

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.45), transparent)" }}
      />
    </div>
  );
}
