"use client";

import { useRouter } from "next/navigation";
import CountUp from "react-countup";
import { Plus, Send, Wallet } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";

export function BalanceCard() {
  const router = useRouter();
  const balance = useAuthStore((state) => state.user?.balance ?? 0);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-sky-600">
            <Wallet size={13} />
            Available Balance
          </p>
          <p className="mt-2 text-4xl font-black tracking-tight text-slate-950">
            <CountUp key={balance} end={balance} duration={0.35} prefix="₹" separator="," />
          </p>
          <p className="mt-2 text-xs text-slate-400">Instant deposits, fast withdrawals, clear ledger.</p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Button variant="sky" className="flex-1 rounded-xl" icon={<Plus size={18} />} onClick={() => router.push(routes.addMoney)}>
          Recharge
        </Button>
        <Button className="flex-1 rounded-xl border-slate-200 bg-slate-100" variant="secondary" icon={<Send size={18} />} onClick={() => router.push(routes.withdraw)}>
          Withdraw
        </Button>
      </div>
    </section>
  );
}
