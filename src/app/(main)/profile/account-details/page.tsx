"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { BankForm } from "@/src/components/profile/BankForm";
import { useAuthStore } from "@/src/store/useAuthStore";

export default function ProfileAccountDetailsPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <Button type="button" variant="ghost" className="rounded-xl" icon={<ArrowLeft size={18} />} onClick={() => router.back()}>
            Back
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-black">Account Details</h1>
            <p className="mt-1 text-sm text-slate-400">Your profile & payout information.</p>
          </div>
        </div>

        <section className="glass-card rounded-2xl p-4">
          <div className="mb-4 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-emerald-300">
              <UserRound size={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-bold">{user?.name ?? "Player"}</p>
              <p className="text-sm text-slate-400">ID: {user?.id ?? "—"}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <div className="flex items-center gap-2 text-sm">
                <Mail size={16} className="text-slate-400" />
                <span className="font-semibold">{user?.email ?? "player@bigwin.app"}</span>
              </div>
              <span className="text-xs font-bold text-slate-400">Email</span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <div className="flex items-center gap-2 text-sm">
                <Phone size={16} className="text-slate-400" />
                <span className="font-semibold">{user?.phone ?? "—"}</span>
              </div>
              <span className="text-xs font-bold text-slate-400">Phone</span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <div className="flex items-center gap-2 text-sm">
                <ShieldCheck size={16} className="text-emerald-300" />
                <span className="font-semibold capitalize">{user?.kycStatus ?? "verified"}</span>
              </div>
              <span className="text-xs font-bold text-slate-400">KYC</span>
            </div>
          </div>
        </section>

        <BankForm />
      </div>
    </AppShell>
  );
}

