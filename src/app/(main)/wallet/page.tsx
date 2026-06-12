"use client";

import { AppShell } from "@/src/components/layout/AppShell";
import { BalanceCard } from "@/src/components/wallet/BalanceCard";
import { WalletHistoryPanel } from "@/src/components/wallet/WalletHistoryPanel";
import { useSocket } from "@/src/hooks/useSocket";

export default function WalletPage() {
  useSocket();

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-3xl font-black text-slate-950 dark:text-white">Wallet</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Add money, withdraw, and track pending, approved, or rejected requests.
          </p>
        </div>
        <BalanceCard />
        <WalletHistoryPanel />
      </div>
    </AppShell>
  );
}
