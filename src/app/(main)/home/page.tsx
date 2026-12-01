"use client";

import Link from "next/link";
import toast from "react-hot-toast";

import { AppShell } from "@/src/components/layout/AppShell";
import {
  FastwinGameCard,
  type FastwinGameVariant,
} from "@/src/components/home/fastwin/FastwinGameCard";
import { Eye, RefreshCw, Sparkles, TrendingDown, TrendingUp, WalletCards, Zap } from "lucide-react";
import { GAME_CATALOG } from "@/src/config/games";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { formatCurrency } from "@/src/utils/formatCurrency";

const HOME_GAME_VARIANTS: Record<string, FastwinGameVariant> = {
  "fast-parity": "fast-parity",
  roulette: "roulette",
  crash: "aviator",
  dice: "dice",
  bomb: "bomb",
  "andar-bahar": "andar-bahar",
  plinko: "plinko",
  "teen-patti": "teen-patti",
  "horse-racing": "horse-racing",
  monopoly: "monopoly",
};

const GAME_BY_ID = new Map(GAME_CATALOG.map((game) => [game.id, game]));
const SAMPLE_WINS = [
  { player: "**8876", amount: "₹980.00", game: "Roulette" },
  { player: "**2479", amount: "₹1,250.00", game: "Fast Parity" },
  { player: "**6531", amount: "₹520.00", game: "Dice" },
  { player: "**3842", amount: "₹2,100.00", game: "Crash" },
];

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const refreshUser = useAuthStore((state) => state.refreshUser);

  const balance = user?.balance ?? 0;
  const userId = user?.id ?? "—";

  return (
    <AppShell>
      <div className="home-page-content space-y-3.5 bg-[#f8fafc] pb-4 md:space-y-5">
        <div aria-label="Sample recent wins" className="flex h-8 w-full max-w-[310px] items-center overflow-hidden rounded-full bg-gradient-to-r from-[#28bf72] to-[#009e80] px-2 text-[11px] font-bold text-white shadow-[0_3px_8px_rgba(5,150,105,.25)] md:h-11 md:max-w-[390px] md:text-sm">
          <span className="z-10 mr-2 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/25"><Zap size={14}/></span>
          <div className="min-w-0 overflow-hidden"><div className="home-win-ticker flex w-max items-center">
            {[...SAMPLE_WINS, ...SAMPLE_WINS].map((win, index) => <span key={`${win.player}-${index}`} className="inline-flex items-center gap-1.5 whitespace-nowrap pr-8"><span>{win.player} won</span><span className="rounded-full bg-white/25 px-2 py-0.5">✨ {win.amount}</span><span>in</span><span className="rounded-full bg-white/25 px-2 py-0.5">{win.game}</span></span>)}
          </div></div>
        </div>

        <section className="rounded-[1rem] bg-gradient-to-br from-[#2162e8] via-[#2859dc] to-[#8735eb] px-4 py-3.5 text-white shadow-[0_8px_18px_rgba(57,76,206,.25)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1 text-[11px] font-bold text-white/85">
                Total Balance <Eye size={13} />
              </p>
              <p className="mt-1.5 text-[1.45rem] font-black leading-none">
                {formatCurrency(balance)}
              </p>
              <p className="mt-3 text-[10px] font-bold text-white/75">
                ID: {userId}
              </p>
            </div>
            <div className="flex w-[6.15rem] shrink-0 flex-col gap-1.5 md:w-[8.5rem]">
              <Link
                href={routes.addMoney} prefetch
                className="flex h-7 items-center justify-center gap-1 rounded-lg bg-white px-2 text-[11px] font-extrabold text-[#3564e3] shadow-sm md:h-9 md:text-sm"
              >
                <TrendingUp size={13} /> Deposit
              </Link>
              <Link
                href={routes.withdraw} prefetch
                className="flex h-7 items-center justify-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2 text-[11px] font-extrabold text-white md:h-9 md:text-sm"
              >
                <TrendingDown size={13} /> Withdraw
              </Link>
            </div>
          </div>
          <button
            onClick={() => void refreshUser()}
            aria-label="Refresh balance"
            className="absolute opacity-0"
          >
            <RefreshCw />
          </button>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <button
            onClick={() => toast("Activity rewards coming soon")}
            className="flex h-[3.45rem] items-center gap-2 rounded-xl bg-gradient-to-r from-[#ff9746] to-[#fc5d10] px-3 text-left text-white shadow-sm md:h-[4.75rem] md:px-4"
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/15">
              <WalletCards size={17} />
            </span>
            <span className="text-xs font-black">
              Activity ✨
              <small className="mt-0.5 block text-[10px]">₹ 500 weekly</small>
            </span>
          </button>
          <button
            onClick={() => toast("Hourly spin coming soon")}
            className="flex h-[3.45rem] items-center gap-2 rounded-xl bg-gradient-to-r from-[#38cfa0] to-[#009c74] px-3 text-left text-white shadow-sm md:h-[4.75rem] md:px-4"
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/15">
              <Sparkles size={17} />
            </span>
            <span className="text-xs font-black">
              Hourly Spin ✨
              <small className="mt-0.5 block text-[10px]">₹ 5,000</small>
            </span>
          </button>
        </section>

        <section className="grid grid-cols-2 items-start gap-5 pb-2 md:grid-cols-4 md:gap-7 md:px-5 [&>*]:min-w-0">
          {Object.entries(HOME_GAME_VARIANTS).map(([gameId, variant]) => {
            const game = GAME_BY_ID.get(gameId);
            if (!game) return null;

            return (
              <FastwinGameCard
                key={game.id}
                variant={variant}
                title={gameId === "crash" ? "Crash" : game.title}
                overlayTitle={game.overlayTitle ?? game.title}
                tagline={game.tagline}
                badge={game.badge}
                duration={game.duration}
                live={game.live}
                href={game.href}
                onClick={() => {
                  toast("Coming soon — we're getting this ready for you.", {
                    icon: "🎮",
                  });
                }}
              />
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
