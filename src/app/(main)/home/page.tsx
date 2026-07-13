"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { AppShell } from "@/src/components/layout/AppShell";
import { FastwinGameCard, type FastwinGameVariant } from "@/src/components/home/fastwin/FastwinGameCard";
import {
  RefreshIcon3D,
} from "@/src/components/home/fastwin/FastwinIcons3D";
import { FastwinReferralBanner } from "@/src/components/home/fastwin/FastwinReferralBanner";
import { GAME_CATALOG } from "@/src/config/games";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { formatCurrency } from "@/src/utils/formatCurrency";

const HOME_GAME_VARIANTS: Record<string, FastwinGameVariant> = {
  crash: "aviator",
  "fast-parity": "fast-parity",
  bomb: "bomb",
  roulette: "roulette",
  "andar-bahar": "andar-bahar",
  dice: "dice",
  plinko: "plinko",
  "teen-patti": "teen-patti",
  "horse-racing": "horse-racing",
  monopoly: "monopoly",
};

const GAME_BY_ID = new Map(GAME_CATALOG.map((game) => [game.id, game]));

export default function HomePage() {
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const refreshUser = useAuthStore((state) => state.refreshUser);

  const balance = user?.balance ?? 0;
  const userId = user?.id ?? "—";

  return (
    <AppShell>
      <div className="space-y-3.5 bg-white pb-4">
        <section className="px-0.5 pt-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-slate-500">Balance</p>
              <div className="mt-0.5 flex items-center gap-2">
                <p className="text-[1.65rem] font-black leading-none tracking-tight text-slate-950">
                  {formatCurrency(balance)}
                </p>
                <button
                  type="button"
                  onClick={() => void refreshUser()}
                  className="grid h-7 w-7 place-items-center rounded-full text-slate-700 transition hover:bg-slate-100"
                  aria-label="Refresh balance"
                >
                  <RefreshIcon3D />
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">ID:{userId}</p>
            </div>

            <div className="flex shrink-0 flex-col gap-2">
              <button
                type="button"
                onClick={() => router.push(routes.addMoney)}
                className="min-w-[5.5rem] rounded-xl bg-[#38bdf8] px-4 py-2 text-sm font-bold text-white shadow-[0_4px_12px_rgba(56,189,248,0.45)] transition hover:brightness-105"
              >
                Recharge
              </button>
              <button
                type="button"
                onClick={() => router.push(routes.withdraw)}
                className="min-w-[5.5rem] rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-500 transition hover:bg-slate-200"
              >
                Withdraw
              </button>
            </div>
          </div>

          {/* <div className="mt-4 flex items-center gap-8">
            <button
              type="button"
              onClick={() => toast("Task reward coming soon")}
              className="flex items-center gap-2.5 text-left transition active:scale-[0.98]"
            >
              <GiftIcon3D size={42} />
              <span className="text-sm font-extrabold text-slate-900">Task reward</span>
            </button>

            <button
              type="button"
              onClick={() => toast("Daily check-in coming soon")}
              className="flex items-center gap-2.5 text-left transition active:scale-[0.98]"
            >
              <CalendarIcon3D size={42} />
              <span className="text-sm font-extrabold text-slate-900">Check in</span>
            </button>
          </div> */}
        </section>

        <FastwinReferralBanner onRefer={() => router.push(routes.profileReferral)} />

        <section className="grid grid-cols-2 gap-3 pb-2 [&>*]:min-w-0">
          {Object.entries(HOME_GAME_VARIANTS).map(([gameId, variant]) => {
            const game = GAME_BY_ID.get(gameId);
            if (!game) return null;

            return (
              <FastwinGameCard
                key={game.id}
                variant={variant}
                title={game.title}
                overlayTitle={game.overlayTitle ?? game.title}
                tagline={game.tagline}
                badge={game.badge}
                duration={game.duration}
                live={game.live}
                onClick={() => {
                  if (game.href) {
                    router.push(game.href);
                    return;
                  }
                  toast("Coming soon — we're getting this ready for you.", { icon: "🎮" });
                }}
              />
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
