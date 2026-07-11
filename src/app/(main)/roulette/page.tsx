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
import { pocketColor, RouletteWheel } from "@/src/components/instant/RouletteWheel";
import { routes } from "@/src/config/routes";
import { useRequireAuth } from "@/src/hooks/useAuth";
import { useInstantGame } from "@/src/hooks/useInstantGame";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { formatCurrency } from "@/src/utils/formatCurrency";

export default function RoulettePage() {
  useRequireAuth();
  const { amount, setAmount, balance, isPlaying, lastResult, roundKey, resetRound, play } = useInstantGame("roulette");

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
        <div className="relative overflow-hidden rounded-3xl border border-amber-500/20 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.4)]"
          style={{ background: "radial-gradient(ellipse at 50% 0%, #0e5a3a 0%, #073a25 55%, #041c12 100%)" }}
        >
          {/* Recent results */}
          <div className="mb-3 flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-emerald-100/60">Recent</span>
            {history.length === 0 ? (
              <span className="text-[11px] text-emerald-100/40">No spins yet</span>
            ) : (
              history.map((value, index) => (
                <span
                  key={`${value}-${index}`}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-black text-white ring-1 ring-white/20"
                  style={{ background: pocketColor(value) }}
                >
                  {value}
                </span>
              ))
            )}
          </div>

          {/* Wheel */}
          <div className="flex justify-center py-2">
            <RouletteWheel
              key={roundKey}
              spin={spin}
              isSpinning={isSpinning}
              isSettling={isSettling}
              won={lastResult?.won}
            />
          </div>

          {/* Result / status banner */}
          <div className="mt-3 min-h-[3.25rem]">
            {revealed && lastResult ? (
              <div
                className={clsx(
                  "instant-pop-in rounded-2xl border px-4 py-2.5 text-center",
                  lastResult.won
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-50"
                    : "border-red-400/30 bg-red-500/15 text-red-50",
                )}
              >
                <p className="text-sm font-black">{getInstantResultHeadline(lastResult)}</p>
                <p className="mt-0.5 text-[11px] opacity-90">{getInstantResultDetail("roulette", lastResult)}</p>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-2.5 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-100/60">Your bet</p>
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
              <Button type="button" variant="secondary" size="lg" className="w-full" onClick={() => setModalOpen(true)}>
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
              onClick={() => setModalOpen(true)}
            >
              {isPlaying ? "Spinning…" : "Place bet"}
            </Button>
          )}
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
