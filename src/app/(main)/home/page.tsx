"use client";

import Link, { useLinkStatus } from "next/link";
import { CalendarCheck, Gift, RefreshCw, Rocket, Zap } from "lucide-react";
import toast from "react-hot-toast";
import { ReferralBanner } from "@/src/components/common/ReferralBanner";
import { AppShell } from "@/src/components/layout/AppShell";
import { WheelIcon3D } from "@/src/components/home/fastwin/FastwinIcons3D";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";

type TileArt =
  | "fast"
  | "parity"
  | "sapre"
  | "dice"
  | "cards"
  | "wheel"
  | "other";

const HOME_TILES: {
  title: string;
  color: string;
  art: TileArt;
  duration?: string;
  href?: string;
}[] = [
  {
    title: "FAST-PARITY",
    color: "#42c5ae",
    art: "fast",
    duration: "30sec",
    href: routes.game,
  },
  {
    title: "PARITY",
    color: "#45acd3",
    art: "parity",
    duration: "3min",
    href: "/parity",
  },
  {
    title: "SAPRE",
    color: "#e6a33e",
    art: "sapre",
    duration: "2min",
    href: "/sapre",
  },
  {
    title: "DICE",
    color: "#7457b8",
    art: "dice",
    duration: "Instant",
    href: routes.dice,
  },
  {
    title: "ANDAR BAHAR",
    color: "#ff8886",
    art: "cards",
    href: routes.andarBahar,
  },
  { title: "ROULETTE", color: "#72bf72", art: "wheel", href: routes.roulette },
  { title: "AVIATOR", color: "#5267b2", art: "other", href: routes.aviator },
  { title: "BOMB", color: "#239f93", art: "other", href: routes.bomb },
  { title: "PLINKO", color: "#eb9145", art: "other", href: routes.plinko },
  {
    title: "TEEN PATTI",
    color: "#d49a42",
    art: "cards",
    href: routes.teenPatti,
  },
  {
    title: "HORSE RACING",
    color: "#36a98f",
    art: "other",
    href: routes.horseRacing,
  },
  { title: "MONOPOLY", color: "#8265b8", art: "wheel", href: routes.monopoly },
];

function Ball({
  children,
  color,
}: {
  children: React.ReactNode;
  color: string;
}) {
  return (
    <span
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-black/10 text-xl font-bold text-white shadow-sm"
      style={{ backgroundColor: color }}
    >
      {children}
    </span>
  );
}

function TileArtwork({ art }: { art: TileArt }) {
  if (art === "fast")
    return (
      <div className="flex flex-col items-center">
        <Rocket
          size={39}
          className="-rotate-12 text-white"
          fill="#ff8b64"
          strokeWidth={1.5}
        />
        <div className="-mt-1 flex -space-x-1">
          <Ball color="#cb3743">2</Ball>
          <Ball color="#161052">
            <Zap size={20} fill="white" />
          </Ball>
          <Ball color="#007342">3</Ball>
        </div>
      </div>
    );
  if (art === "parity")
    return (
      <div className="flex -space-x-1">
        <Ball color="#c73742">8</Ball>
        <Ball color="#007341">7</Ball>
      </div>
    );
  if (art === "sapre")
    return (
      <div className="relative flex pt-7 -space-x-1">
        <Ball color="#c73742">8</Ball>
        <Ball color="#007341">7</Ball>
        <span className="absolute left-1/2 top-0 -translate-x-1/2">
          <Ball color="#7224ec">5</Ball>
        </span>
      </div>
    );
  if (art === "dice")
    return (
      <div className="relative w-[80%]">
        <span className="absolute -top-9 left-1/2 -translate-x-1/2 rounded bg-[#ff9148] px-2 py-1 text-xs text-white">
          50
        </span>
        <div className="h-4 rounded-full bg-slate-200 shadow-inner">
          <div className="relative h-full w-1/2 rounded-full bg-[#ff9148]">
            <span className="absolute -right-2 -top-1 h-6 w-6 rounded-full bg-[#ff9148]" />
          </div>
        </div>
      </div>
    );
  if (art === "cards")
    return (
      <div className="relative flex -space-x-1">
        <span className="grid h-20 w-14 place-items-center rounded bg-white text-4xl text-red-500 shadow">
          ♥
        </span>
        <span className="grid h-20 w-14 place-items-center rounded bg-white text-4xl text-slate-900 shadow">
          ♠
        </span>
        <span className="absolute inset-x-0 -bottom-3 text-center text-3xl font-black text-[#25154f]">
          VS
        </span>
      </div>
    );
  if (art === "wheel")
    return (
      <WheelIcon3D size={105} animated className="max-h-[65%] max-w-[70%]" />
    );
  return <Zap size={62} className="text-white/90" fill="white" />;
}

function CardPending() {
  const { pending } = useLinkStatus();
  return pending ? (
    <span
      role="status"
      className="absolute inset-0 z-20 grid place-items-center bg-black/30 text-sm font-semibold text-white"
    >
      Loading…
    </span>
  ) : null;
}

function GameTile({ tile }: { tile: (typeof HOME_TILES)[number] }) {
  const className =
    "home-game-card group relative flex aspect-square w-full min-w-0 flex-col items-center justify-end overflow-hidden rounded-[9px] px-2 pb-4 text-white shadow-[0_2px_6px_rgba(0,0,0,.22)] transition-transform active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600";
  const content = (
    <>
      <div className="absolute inset-x-0 top-[17%] flex h-[49%] items-center justify-center">
        <TileArtwork art={tile.art} />
      </div>
      {tile.duration ? (
        <span className="absolute bottom-[21%] rounded-full bg-black/15 px-4 py-0.5 text-xs text-white/75">
          {tile.duration}
        </span>
      ) : null}
      <span className="relative text-center text-[clamp(1rem,4.5vw,1.3rem)] font-black leading-tight tracking-wide">
        {tile.title}
      </span>
    </>
  );
  const style = { backgroundColor: tile.color };
  if (tile.href)
    return (
      <Link href={tile.href} prefetch className={className} style={style}>
        {content}
        <CardPending />
      </Link>
    );
  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={() => toast(`${tile.title} is coming soon`)}
    >
      {content}
    </button>
  );
}

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const refreshUser = useAuthStore((state) => state.refreshUser);
  const balance = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(user?.balance ?? 0);

  return (
    <AppShell>
      <div className="home-page-content pb-2 pt-2">
        <section className="flex items-start justify-between gap-3 px-4 pb-2 pt-0">
          <div className="min-w-0">
            <p className="text-lg text-[#777]">Balance</p>
            <div className="mt-1 flex items-center gap-2">
              <p className="text-[1.55rem] font-bold text-[#303239]">
                {balance}
              </p>
              <button
                type="button"
                onClick={() => void refreshUser()}
                aria-label="Refresh balance"
                className="rounded-full text-slate-900"
              >
                <RefreshCw size={23} />
              </button>
            </div>
            <p className="mt-1 text-base text-[#999]">
              ID:{user?.publicId ?? "—"}
            </p>
          </div>
          <div className="flex w-[104px] shrink-0 flex-col gap-2">
            <Link
              href={routes.addMoney}
              prefetch
              className="grid h-12 place-items-center rounded-[14px] bg-[#058dff] text-sm font-extrabold text-white shadow-sm"
            >
              Recharge
            </Link>
            <Link
              href={routes.withdraw}
              prefetch
              className="grid h-12 place-items-center rounded-[14px] bg-[#e9e9e9] text-sm font-extrabold text-[#777]"
            >
              Withdraw
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-4 px-3 pb-3 pt-4">
          <button
            type="button"
            onClick={() => toast("Task rewards coming soon")}
            className="flex items-center gap-3 text-left"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#ff9900] text-white">
              <Gift size={22} />
            </span>
            <span className="text-sm font-bold text-[#303239]">
              Task reward
            </span>
          </button>
          <button
            type="button"
            onClick={() => toast("Check in coming soon")}
            className="flex items-center gap-3 text-left"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#00aa87] text-white">
              <CalendarCheck size={22} />
            </span>
            <span className="text-sm font-bold text-[#303239]">Check in</span>
          </button>
        </section>

        <ReferralBanner />

        <section
          aria-label="Games"
          className="mx-2 mt-3 grid grid-cols-2 items-start gap-3 pb-2"
        >
          {HOME_TILES.map((tile) => (
            <GameTile key={tile.title} tile={tile} />
          ))}
        </section>
      </div>
    </AppShell>
  );
}
