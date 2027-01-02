"use client";

import { FloatingTelegramButton } from "@/src/components/home/TelegramCommunityCard";

import Link, { useLinkStatus } from "next/link";
import { CalendarCheck, Gift, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReferralBanner } from "@/src/components/common/ReferralBanner";
import { AppShell } from "@/src/components/layout/AppShell";
import Image from "next/image";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";

const HOME_TILES = [
  {
    title: "Fast Parity (30 sec)",
    image: "30SecParity.jpeg",
    href: routes.game,
  },
  { title: "Aviator", image: "Aviator.jpeg", href: routes.aviator },
  { title: "Roulette", image: "Roulette.jpeg", href: routes.roulette },
  { title: "Parity (3 min)", image: "3minParity.jpeg", href: "/parity" },
  { title: "Sapre (2 min)", image: "sapre.jpeg", href: "/sapre" },
  { title: "Dice", image: "dice.jpeg", href: routes.dice },
  { title: "Andar Bahar", image: "AndarBahar.jpeg", href: routes.andarBahar },
  { title: "Bomb", image: "Bomb.jpeg", href: routes.bomb },
  { title: "Plinko", image: "Plinko.jpeg", href: routes.plinko },
  { title: "Teen Patti", image: "TeenPatti.jpeg", href: routes.teenPatti },
  {
    title: "Horse Racing",
    image: "HorseRacing.jpeg",
    href: routes.horseRacing,
  },
  { title: "Monopoly", image: "monoPoly.jpeg", href: routes.monopoly },
] as const;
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
  return (
    <Link
      href={tile.href}
      prefetch
      className="home-game-card relative block aspect-square overflow-hidden rounded-[9px] shadow-md active:scale-[.98] focus-visible:outline-sky-600"
    >
      <Image
        src={`/images/gameCard/${tile.image}`}
        alt={tile.title}
        fill
        unoptimized
        loading={
          tile === HOME_TILES[0] || tile === HOME_TILES[1] ? "eager" : "lazy"
        }
        className="object-cover"
      />
      <CardPending />
    </Link>
  );
}
export default function HomePage() {
  const router = useRouter();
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
            onClick={() => router.push("/rewards")}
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
            onClick={() => router.push("/check-in")}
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
      <FloatingTelegramButton />
    </AppShell>
  );
}
