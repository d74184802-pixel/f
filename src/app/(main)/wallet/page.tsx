"use client";

import { useEffect } from "react";
import { AppShell } from "@/src/components/layout/AppShell";
import { BalanceCard } from "@/src/components/wallet/BalanceCard";
// import { TransactionList } from "@/src/components/wallet/TransactionList";
import { useSocket } from "@/src/hooks/useSocket";
import { useWalletStore } from "@/src/store/useWalletStore";

export default function WalletPage() {
  useSocket();
  // const transactions = useWalletStore((state) => state.transactions);
  // const isLoading = useWalletStore((state) => state.isLoading);
  const hydrateWallet = useWalletStore((state) => state.hydrateWallet);

  useEffect(() => {
    void hydrateWallet();
  }, [hydrateWallet]);

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-3xl font-black">Wallet</h1>
          <p className="mt-2 text-sm text-slate-400">Track balance, deposits, withdrawals, wins, and game debits.</p>
        </div>
        <BalanceCard />
        {/* <TransactionList transactions={transactions} isLoading={isLoading} /> */}
      </div>
    </AppShell>
  );
}
