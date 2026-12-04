"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { ArrowLeftRight, IndianRupee } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { Loader } from "@/src/components/common/Loader";
import { AgentDashboardPanel } from "@/src/components/agent/AgentDashboardPanel";
import { TransferMovePanel } from "@/src/components/transfer/TransferMovePanel";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useTransferStore } from "@/src/store/useTransferStore";

type HubTab = "transfer" | "agent";

export default function TransferPage() {
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const role = useAuthStore((state) => state.role);
  const canTransfer = useTransferStore((state) => state.canTransfer);
  const hasLoadedAccess = useTransferStore((state) => state.hasLoadedAccess);

  const showTransferTab = canTransfer;
  const showAgentTab = role === "agent";
  const canAccessHub = showTransferTab || showAgentTab;

  const [preferredTab, setPreferredTab] = useState<HubTab | null>(null);

  const activeTab = useMemo((): HubTab => {
    if (preferredTab === "transfer" && showTransferTab) {
      return "transfer";
    }
    if (preferredTab === "agent" && showAgentTab) {
      return "agent";
    }
    if (!showTransferTab && showAgentTab) {
      return "agent";
    }
    if (showTransferTab && !showAgentTab) {
      return "transfer";
    }
    return "agent";
  }, [preferredTab, showAgentTab, showTransferTab]);

  useEffect(() => {
    if (!hasHydrated || (!showAgentTab && !hasLoadedAccess)) {
      return;
    }

    if (!canAccessHub) {
      router.replace(routes.home);
    }
  }, [canAccessHub, hasHydrated, hasLoadedAccess, showAgentTab, router]);

  if (!hasHydrated || (!showAgentTab && !hasLoadedAccess)) {
    return (
      <AppShell>
        <div className="flex justify-center py-16">
          <Loader />
        </div>
      </AppShell>
    );
  }

  if (!canAccessHub) {
    return (
      <AppShell>
        <div className="flex justify-center py-16">
          <Loader label="Redirecting…" />
        </div>
      </AppShell>
    );
  }

  const pageTitle =
    showTransferTab && showAgentTab
      ? "Transfer & Agent"
      : showAgentTab
        ? "Agent"
        : "Transfer";

  const pageSubtitle =
    showTransferTab && showAgentTab
      ? "Move balance between accounts or manage add-money requests."
      : showAgentTab
        ? "Review incoming UPI payments and keep your profile current."
        : "Move balance between allowed accounts.";

  return (
    <AppShell>
      <div className="space-y-4 pb-2">
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#38bdf8] via-[#0ea5e9] to-[#0284c7] p-4 text-white shadow-[0_10px_28px_rgba(14,165,233,0.35)]">
          <div className="mb-1 flex items-center gap-2 text-white/80">
            <ArrowLeftRight size={18} />
            <span className="text-xs font-semibold uppercase tracking-wide">Recharge Requests</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">{pageTitle}</h1>
          <p className="mt-1 text-xs text-white/85">{pageSubtitle}</p>
        </section>

        {showTransferTab && showAgentTab ? (
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setPreferredTab("agent")}
              className={clsx(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition",
                activeTab === "agent"
                  ? "bg-sky-500 text-white shadow-[0_4px_12px_rgba(14,165,233,0.3)]"
                  : "text-slate-500",
              )}
            >
              <IndianRupee size={14} />
              Recharge Requests
            </button>
            <button
              type="button"
              onClick={() => setPreferredTab("transfer")}
              className={clsx(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition",
                activeTab === "transfer"
                  ? "bg-sky-500 text-white shadow-[0_4px_12px_rgba(14,165,233,0.3)]"
                  : "text-slate-500",
              )}
            >
              <ArrowLeftRight size={14} />
              Move balance
            </button>
          </div>
        ) : null}
        {activeTab === "agent" && showAgentTab ? (
          <AgentDashboardPanel embedded />
        ) : null}
        {activeTab === "transfer" && showTransferTab ? (
          <TransferMovePanel />
        ) : null}
      </div>
    </AppShell>
  );
}
