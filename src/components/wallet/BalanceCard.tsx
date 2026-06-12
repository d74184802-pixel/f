"use client";

import { useRouter } from "next/navigation";
import CountUp from "react-countup";
import { Plus, Send } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";

export function BalanceCard() {
  const router = useRouter();
  const balance = useAuthStore((state) => state.user?.balance ?? 0);

  return (
    <section className="glass-card neon-border rounded-xl p-5">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Available Balance</p>
      <div className="mt-3 flex flex-col gap-4">
        <div>
          <p className="text-4xl font-black tracking-tight text-slate-950 dark:text-white">
            <CountUp key={balance} end={balance} duration={0.35} prefix="₹" separator="," />
          </p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Instant deposits, fast withdrawals, clear ledger.</p>
        </div>
        <div className="flex gap-2">
          <Button icon={<Plus size={18} />} onClick={() => router.push(routes.addMoney)}>
            Add Money
          </Button>
          <Button className="flex-1" variant="secondary" icon={<Send size={18} />} onClick={() => router.push(routes.withdraw)}>
            Withdraw
          </Button>
        </div>
      </div>
    </section>
  );
}
