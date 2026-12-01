"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ArrowLeft, Wallet } from "lucide-react";
import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { getInstantResultDetail, getInstantResultHeadline } from "@/src/components/instant/instantResultCopy";
import { RouletteBetModal, rouletteBetLabel, type RouletteBet } from "@/src/components/instant/RouletteBetModal";
import { RouletteTableFelt } from "@/src/components/instant/RouletteTableFelt";
import { GameOrdersSection } from "@/src/components/game/orders/GameOrdersSection";
import { pocketColor, pocketColorName, RouletteWheel } from "@/src/components/instant/RouletteWheel";
import { routes } from "@/src/config/routes";
import { useRequireAuth } from "@/src/hooks/useAuth";
import { useInstantGame } from "@/src/hooks/useInstantGame";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { warmupRouletteAudio } from "@/src/lib/sounds/rouletteSounds";
import { formatCurrency } from "@/src/utils/formatCurrency";

export default function RoulettePage() {
  useRequireAuth();
  const { amount, setAmount, balance, isPlaying, lastResult, roundKey, resetRound, play, notifyAnimationComplete } = useInstantGame("roulette");

  const [bet, setBet] = useState<RouletteBet>("red");
  const [betNumber, setBetNumber] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [history, setHistory] = useState<number[]>([]);
  const seenRef = useRef<string | null>(null);

  const spin = typeof lastResult?.outcome.spin === "number" ? lastResult.outcome.spin : null;
  const revealed = Boolean(lastResult && !isPlaying);
  const isSpinning = Boolean(isPlaying && !lastResult);
  const isSettling = Boolean(isPlaying && lastResult) || revealed;

  useEffect(() => {
    if (lastResult && spin !== null && !isPlaying && seenRef.current !== lastResult.betId) {
      seenRef.current = lastResult.betId;
      setHistory((prev) => [spin, ...prev].slice(0, 14));
    }
  }, [lastResult, spin, isPlaying]);

  async function runSpin(nextBet: RouletteBet, nextNumber: number | null) {
    await warmupRouletteAudio();
    try {
      await play(nextBet === "number" ? { bet: nextBet, number: nextNumber } : { bet: nextBet });
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  }

  function handleConfirm() {
    setModalOpen(false);
    void runSpin(bet, betNumber);
  }

  function handleSpinAgain() {
    resetRound();
    void runSpin(bet, betNumber);
  }

  const canBet = amount <= balance && (bet !== "number" || betNumber !== null);

  return (
    <AppShell>
      <div className="flex flex-col gap-3.5">
        {/* Header */}
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              href={routes.home}
              className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.06] text-white/70"
              aria-label="Back"
            >
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="text-base font-black leading-none text-slate-950 dark:text-white">Roulette</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">European · single zero</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1.5">
            <Wallet size={14} className="text-emerald-500 dark:text-emerald-400" />
            <span className="text-sm font-bold tabular-nums text-slate-950 dark:text-white">
              {formatCurrency(balance)}
            </span>
          </div>
        </header>

        {/* Casino table */}
        <div
          className="relative overflow-hidden rounded-2xl border border-emerald-900/40 shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
          style={{
            background:
              "radial-gradient(ellipse 120% 80% at 50% 0%, #0f6844 0%, #0a4d32 42%, #062a1c 100%)",
            minHeight: 420,
          }}
        >
          <RouletteTableFelt />

          {/* Winning callout — matches reference "Red 32!" style */}
          <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center px-4">
            {revealed && spin !== null ? (
              <p
                className="instant-pop-in text-center text-2xl font-black tracking-tight sm:text-3xl"
                style={{
                  color: "#fde047",
                  textShadow:
                    "2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 0 3px 8px rgba(0,0,0,0.6)",
                }}
              >
                {pocketColorName(spin)} {spin}!
              </p>
            ) : isPlaying ? (
              <p
                className="text-center text-lg font-black uppercase tracking-widest text-yellow-200/90"
                style={{ textShadow: "0 2px 6px rgba(0,0,0,0.7)" }}
              >
                {isSpinning ? "Spinning…" : "Settling…"}
              </p>
            ) : null}
          </div>

          {/* Wheel + vertical history */}
          <div className="relative grid place-items-center pb-4 pt-14">
            <div className="origin-center max-[400px]:scale-[0.82]">
            <RouletteWheel
              key={roundKey}
              spin={spin}
              isSpinning={isSpinning}
              isSettling={isSettling}
              isPlaying={isPlaying}
              won={lastResult?.won}
              onSpinComplete={notifyAnimationComplete}
            />
            </div>

            <div className="absolute right-2 top-24 z-10 flex flex-col gap-1">
              {history.length === 0 ? (
                <span className="w-7 text-[9px] font-semibold uppercase leading-tight text-emerald-100/40">Hist</span>
              ) : (
                history.slice(0, 8).map((value, index) => (
                  <span
                    key={`${value}-${index}`}
                    className="grid h-7 w-7 place-items-center rounded-full text-[11px] font-black text-white ring-1 ring-white/25"
                    style={{
                      background: pocketColor(value),
                      boxShadow: index === 0 ? "0 0 10px rgba(255,255,255,0.35)" : undefined,
                    }}
                  >
                    {value}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Decorative chips (visual only) */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-end gap-0">
            <div
              className="grid h-9 w-9 place-items-center rounded-full text-[9px] font-black text-white"
              style={{
                background: "radial-gradient(circle at 35% 30%, #374151, #111827)",
                boxShadow: "0 2px 6px rgba(0,0,0,0.5), inset 0 0 0 2px rgba(255,255,255,0.15)",
              }}
            >
              100
            </div>
            <div
              className="-ml-2 grid h-9 w-9 place-items-center rounded-full text-[9px] font-black text-white"
              style={{
                background: "radial-gradient(circle at 35% 30%, #60a5fa, #1d4ed8)",
                boxShadow: "0 2px 6px rgba(0,0,0,0.5), inset 0 0 0 2px rgba(255,255,255,0.2)",
              }}
            >
              500
            </div>
          </div>

          {/* Bet / result strip */}
          <div className="relative z-10 mx-3 mb-3 min-h-[3rem]">
            {revealed && lastResult ? (
              <div
                className={clsx(
                  "instant-pop-in rounded-xl border px-4 py-2 text-center backdrop-blur-sm",
                  lastResult.won
                    ? "border-emerald-400/35 bg-emerald-950/50 text-emerald-50"
                    : "border-red-400/30 bg-red-950/45 text-red-50",
                )}
              >
                <p className="text-sm font-black">{getInstantResultHeadline(lastResult)}</p>
                <p className="mt-0.5 text-[11px] opacity-90">{getInstantResultDetail("roulette", lastResult)}</p>
              </div>
            ) : (
              <div className="rounded-xl border border-white/15 bg-black/25 px-4 py-2 text-center backdrop-blur-sm">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-100/55">Your bet</p>
                <p className="mt-0.5 text-sm font-black text-white">
                  {rouletteBetLabel(bet, betNumber)} · {formatCurrency(amount)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 gap-2">
          {revealed ? (
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="secondary" size="lg" className="w-full" onClick={() => { void warmupRouletteAudio(); setModalOpen(true); }}>
                Change bet
              </Button>
              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={!canBet}
                onClick={handleSpinAgain}
              >
                Spin again
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              size="lg"
              className="h-12 w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-base font-black text-white shadow-[0_10px_30px_rgba(217,119,6,0.35)] hover:from-amber-400 hover:to-amber-500"
              isLoading={isSpinning || isSettling}
              disabled={isPlaying}
              onClick={() => {
                void warmupRouletteAudio();
                setModalOpen(true);
              }}
            >
              {isPlaying ? "Spinning…" : "Place bet"}
            </Button>
          )}
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
          <GameOrdersSection game="roulette" defaultTab="mine" scrollable={false} />
        </div>
      </div>

      <RouletteBetModal
        isOpen={modalOpen}
        bet={bet}
        number={betNumber}
        amount={amount}
        balance={balance}
        isLoading={isPlaying}
        onClose={() => setModalOpen(false)}
        onBetChange={(nextBet) => {
          setBet(nextBet);
          setBetNumber(null);
        }}
        onNumberChange={(value) => {
          setBet("number");
          setBetNumber(value);
        }}
        onAmountChange={setAmount}
        onConfirm={handleConfirm}
      />
    </AppShell>
  );
}
