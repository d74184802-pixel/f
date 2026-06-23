"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { getSystemWalletApi } from "@/src/api/admin.api";
import { Loader } from "@/src/components/common/Loader";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import type { SystemWallet } from "@/src/types/admin.types";
import { formatCurrency } from "@/src/utils/formatCurrency";

export function AdminGameWalletsPanel() {
  const [wallets, setWallets] = useState<SystemWallet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await getSystemWalletApi();
        if (!cancelled) {
          setWallets(response.wallets ?? [response]);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(getSafeApiErrorMessage(loadError));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();
    const interval = window.setInterval(() => {
      void load();
    }, 10000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  if (isLoading && wallets.length === 0) {
    return (
      <section className="flex justify-center rounded-2xl border border-white/10 bg-white/[0.04] p-6">
        <Loader />
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
      <div className="mb-3 flex items-center gap-2">
        <Wallet size={16} className="text-emerald-300" />
        <h2 className="text-sm font-black text-slate-100">Game wallets</h2>
      </div>

      {error ? <p className="mb-2 text-xs text-red-300">{error}</p> : null}

      <div className="grid grid-cols-2 gap-2">
        {wallets.map((wallet) => (
          <div
            key={wallet.id}
            className="rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {wallet.label ?? wallet.game ?? "Game"}
            </p>
            <p className="mt-1 text-base font-black text-emerald-100">
              {formatCurrency(wallet.balance)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
