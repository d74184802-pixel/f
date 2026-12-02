"use client";

import clsx from "clsx";
import { ShieldAlert, Sparkles, Wallet } from "lucide-react";
import { AdminColorChips } from "@/src/components/admin/AdminColorChips";
import { ColorSwatch, apiColorToUi } from "@/src/components/admin/ColorSwatch";
import { AdminProtectionBanner } from "@/src/components/admin/AdminProtectionBanner";
import { Loader } from "@/src/components/common/Loader";
import { useAdminStore } from "@/src/store/useAdminStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { outcomeColorsFromApi } from "@/src/utils/adminQueue";
import type { OutcomeRisk } from "@/src/types/admin.types";

function OutcomeRow({
  outcome,
  highlight,
  label,
}: {
  outcome: OutcomeRisk;
  highlight?: "recommended" | "unsafe";
  label?: string;
}) {
  return (
    <tr
      className={clsx(
        "border-t border-white/5",
        highlight === "recommended" && "bg-emerald-400/10",
        highlight === "unsafe" && "bg-red-500/5",
      )}
    >
      <td className="px-2 py-2 font-black text-white">{outcome.number}</td>
      <td className="px-2 py-2">
        <AdminColorChips colors={outcomeColorsFromApi(outcome)} />
      </td>
      <td className="px-2 py-2 text-right text-xs text-slate-300">{formatCurrency(outcome.winningPayout)}</td>
      <td className="px-2 py-2 text-right text-xs text-slate-300">{formatCurrency(outcome.losingBets)}</td>
      <td
        className={clsx(
          "px-2 py-2 text-right text-xs font-semibold",
          outcome.remainingBalance > 0 ? "text-emerald-300" : "text-red-300",
        )}
      >
        {formatCurrency(outcome.remainingBalance)}
      </td>
      <td className="px-2 py-2 text-right">
        {label ? (
          <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
            {label}
          </span>
        ) : null}
        <span
          className={clsx(
            "ml-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase",
            outcome.safe
              ? "bg-emerald-500/20 text-emerald-200"
              : "bg-red-500/20 text-red-200",
          )}
        >
          {outcome.safe ? "Safe" : "Unsafe"}
        </span>
      </td>
    </tr>
  );
}

export function AdminRiskCommandCenter() {
  const houseWallet = useAdminStore((state) => state.houseWallet);
  const risk = useAdminStore((state) => state.riskAnalysis);
  const isRiskLoading = useAdminStore((state) => state.isRiskLoading);
  const error = useAdminStore((state) => state.error);
  const fetchRiskDashboard = useAdminStore((state) => state.fetchRiskDashboard);
  const protectionMode = useAdminStore((state) => state.protectionMode);

  if (isRiskLoading && !risk) {
    return (
      <div className="flex justify-center py-16">
        <Loader />
      </div>
    );
  }

  if (!risk) {
    return (
      <div role="alert" className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-center text-sm text-slate-400">
        <p>{error ?? "Risk data unavailable. Please try again."}</p>
        <button type="button" onClick={() => void fetchRiskDashboard().catch(() => undefined)} className="mt-3 rounded-lg bg-white/10 px-4 py-2 font-semibold text-white">Retry</button>
      </div>
    );
  }

  const houseBalance = houseWallet?.balance ?? risk.systemBalance;
  const recommended = risk.recommendedOutcome;

  return (
    <div className="space-y-4">
      <AdminProtectionBanner />

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-3">
          <div className="flex items-center gap-1.5 text-emerald-200/80">
            <Wallet size={14} />
            <p className="text-[10px] font-bold uppercase tracking-wide">House balance</p>
          </div>
          <p className="mt-1 text-xl font-black text-emerald-50">{formatCurrency(houseBalance)}</p>
          <p className="text-[10px] text-emerald-100/60">Color game wallet</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Round bets</p>
          <p className="mt-1 text-xl font-black">{formatCurrency(risk.totalCollectedBets)}</p>
          <p className="truncate text-[10px] text-slate-500">{risk.roundId}</p>
        </div>
        <div className="col-span-2 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2">
          <p className="text-xs text-slate-400">Active round</p>
          <span
            className={clsx(
              "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
              protectionMode
                ? "bg-red-500/25 text-red-200"
                : "bg-emerald-500/20 text-emerald-200",
            )}
          >
            {protectionMode ? "Protection ON" : "Normal"}
          </span>
        </div>
      </div>

      {recommended && !protectionMode ? (
        <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-400/15 to-slate-950/80 p-4">
          <div className="flex items-center gap-2 text-amber-200">
            <Sparkles size={16} />
            <p className="text-sm font-black">Engine recommendation</p>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-3xl font-black text-white">{recommended.number}</span>
            <AdminColorChips colors={outcomeColorsFromApi(recommended)} size="md" />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Remaining after outcome:{" "}
            <span className="font-bold text-emerald-300">{formatCurrency(recommended.remainingBalance)}</span>
          </p>
        </div>
      ) : null}

      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <p className="mb-2 text-sm font-black text-slate-200">Bet exposure</p>
        <div className="grid grid-cols-3 gap-2">
          {(["RED", "GREEN", "VIOLET"] as const).map((color) => (
            <div key={color} className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/50 px-2 py-2">
              <ColorSwatch color={apiColorToUi(color)} size="md" />
              <p className="text-sm font-black">{formatCurrency(risk.betTotals[color])}</p>
            </div>
          ))}
        </div>
        <p className="mb-1 mt-3 text-[10px] font-bold uppercase text-slate-500">Numbers 0–9</p>
        <div className="grid grid-cols-5 gap-1">
          {(risk.betTotals?.numbers ?? []).map((amount, number) => (
            <div
              key={number}
              className="rounded-lg border border-white/10 bg-slate-950/40 px-1 py-1.5 text-center"
            >
              <p className="text-[10px] text-slate-500">{number}</p>
              <p className="text-[11px] font-bold text-slate-200">{formatCurrency(amount)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <div className="mb-2 flex items-center gap-2">
          <ShieldAlert size={16} className="text-slate-400" />
          <p className="text-sm font-black text-slate-200">Outcome matrix (0–9)</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead>
              <tr className="text-[10px] uppercase text-slate-500">
                <th className="px-2 py-1">#</th>
                <th className="px-2 py-1">Colors</th>
                <th className="px-2 py-1 text-right">Payout</th>
                <th className="px-2 py-1 text-right">Losing</th>
                <th className="px-2 py-1 text-right">Remaining</th>
                <th className="px-2 py-1 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {(risk.outcomes ?? []).map((outcome) => (
                <OutcomeRow
                  key={outcome.number}
                  outcome={outcome}
                  highlight={
                    recommended?.number === outcome.number
                      ? "recommended"
                      : !outcome.safe
                        ? "unsafe"
                        : undefined
                  }
                  label={
                    recommended?.number === outcome.number ? "Engine" : undefined
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
