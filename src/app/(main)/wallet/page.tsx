"use client";

import { AppShell } from "@/src/components/layout/AppShell";
import { BalanceCard } from "@/src/components/wallet/BalanceCard";
import { WalletHistoryPanel } from "@/src/components/wallet/WalletHistoryPanel";
import { FastwinPageHeader } from "@/src/components/home/fastwin/FastwinPageHeader";
import { useSocket } from "@/src/hooks/useSocket";

export default function WalletPage() {
  useSocket();

  return (
    <AppShell>
      <div className="space-y-4 pb-2">
        <FastwinPageHeader
          eyebrow="Wallet"
          title="My Wallet"
          subtitle="Add money, withdraw, and track pending, approved, or rejected requests."
        />
        <BalanceCard />
        <WalletHistoryPanel />
      </div>
    </AppShell>
  );
}
