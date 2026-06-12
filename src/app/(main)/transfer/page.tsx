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
    if (!hasHydrated || !hasLoadedAccess) {
      return;
    }

    if (!canAccessHub) {
      router.replace(routes.home);
    }
  }, [canAccessHub, hasHydrated, hasLoadedAccess, router]);

  if (!hasHydrated || !hasLoadedAccess) {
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
      <div className="space-y-3">
        <div>
          <div className="mb-1 flex items-center gap-2 text-emerald-600 dark:text-emerald-300">
            <ArrowLeftRight size={18} />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Recharge Requests
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-950 dark:text-white">{pageTitle}</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{pageSubtitle}</p>
        </div>

        {showTransferTab && showAgentTab ? (
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-white/[0.04]">
            <button
              type="button"
              onClick={() => setPreferredTab("agent")}
              className={clsx(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition",
                activeTab === "agent"
                  ? "bg-emerald-500 text-white"
                  : "text-slate-500 dark:text-slate-400",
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
                  ? "bg-emerald-500 text-white"
                  : "text-slate-500 dark:text-slate-400",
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
