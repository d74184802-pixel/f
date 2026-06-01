"use client";

import { AdminColorChips } from "@/src/components/admin/AdminColorChips";
import { outcomeColorsFromApi } from "@/src/utils/adminQueue";
import { AdminProtectionBanner } from "@/src/components/admin/AdminProtectionBanner";
import { useAdminStore } from "@/src/store/useAdminStore";
import { formatCurrency } from "@/src/utils/formatCurrency";

export function AdminQueueRiskSummary() {
  const risk = useAdminStore((state) => state.riskAnalysis);
  const current = useAdminStore((state) => state.currentPrediction);
  const protectionMode = useAdminStore((state) => state.protectionMode);

  if (!risk && !protectionMode) {
    return null;
  }

  const slotRisk = current
    ? risk?.outcomes.find((outcome) => outcome.number === current.number)
    : undefined;

  return (
    <div className="space-y-3">
      <AdminProtectionBanner />
      {risk ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Risk for current upcoming · #{current?.number ?? "—"}
          </p>
          {current ? (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <AdminColorChips colors={outcomeColorsFromApi(current)} size="sm" />
            </div>
          ) : null}
          {slotRisk ? (
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-slate-500">Remaining</p>
                <p
                  className={
                    slotRisk.remainingBalance > 0 ? "font-bold text-emerald-300" : "font-bold text-red-300"
                  }
                >
                  {formatCurrency(slotRisk.remainingBalance)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Status</p>
                <p className={slotRisk.safe ? "font-bold text-emerald-300" : "font-bold text-red-300"}>
                  {slotRisk.safe ? "Safe" : "Unsafe"}
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-500">Select a number to preview risk from matrix.</p>
          )}
          <p className="mt-2 text-[10px] text-slate-500">
            House: {formatCurrency(risk.systemBalance)} · Bets: {formatCurrency(risk.totalCollectedBets)}
          </p>
        </div>
      ) : null}
    </div>
  );
}
