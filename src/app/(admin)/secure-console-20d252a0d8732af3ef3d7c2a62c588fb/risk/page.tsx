"use client";

import { useEffect, useState } from "react";
import { AdminParityRisk } from "@/src/components/admin/AdminParityRisk";
import { AdminRiskCommandCenter } from "@/src/components/admin/AdminRiskCommandCenter";
import { AdminUpcomingResultBoard } from "@/src/components/admin/AdminUpcomingResultBoard";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { useAdminRiskPolling } from "@/src/hooks/useAdminRisk";
import { useRoundSync } from "@/src/hooks/useRoundSync";
import { useSocket } from "@/src/hooks/useSocket";
import { useAdminStore } from "@/src/store/useAdminStore";

export default function AdminRiskPage() {
  const [parity, setParity] = useState(false);
  useRoundSync();
  useSocket();
  useAdminRiskPolling(true);

  useEffect(() => {
    void useAdminStore.getState().fetchUpcomingQueue({ silent: true }).catch(() => undefined);
    void useAdminStore.getState().fetchAdminAnalytics({ silent: true }).catch(() => undefined);
  }, []);

  return (
    <AdminShell title="Risk Command">
      <div className="space-y-4">
        <div className="flex gap-2 rounded-xl border bg-white p-2">
          {["Fast Parity","Parity"].map((label, i) => (
            <button key={label} aria-pressed={parity === Boolean(i)} onClick={() => setParity(Boolean(i))}
              className="flex-1 rounded-lg p-2 font-semibold text-slate-700 aria-pressed:bg-sky-100 aria-pressed:text-sky-800">
              {label}
            </button>
          ))}
        </div>
        {parity ? <AdminParityRisk /> : <><AdminUpcomingResultBoard /><AdminRiskCommandCenter /></>}
      </div>
    </AdminShell>
  );
}
