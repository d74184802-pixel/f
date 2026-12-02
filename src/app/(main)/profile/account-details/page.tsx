"use client";

import { Phone, ShieldCheck, UserRound } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { BankForm } from "@/src/components/profile/BankForm";
import { FastwinBackHeader } from "@/src/components/home/fastwin/FastwinBackHeader";
import { FastwinCard } from "@/src/components/home/fastwin/FastwinCard";
import { useAuthStore } from "@/src/store/useAuthStore";

export default function ProfileAccountDetailsPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <AppShell>
      <div className="space-y-4">
        <FastwinBackHeader title="Account Details" />

        <FastwinCard>
          <div className="mb-4 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-sky-50 text-sky-600">
              <UserRound size={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-slate-900">{user?.name ?? "Player"}</p>
              <p className="text-sm text-slate-500">ID: {user?.publicId ?? "—"}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-2 text-sm text-slate-900">
                <Phone size={16} className="text-slate-400" />
                <span className="font-semibold">{user?.phone ?? "—"}</span>
              </div>
              <span className="text-xs font-bold text-slate-400">Phone</span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-2 text-sm text-slate-900">
                <ShieldCheck size={16} className="text-sky-600" />
                <span className="font-semibold capitalize">{user?.kycStatus ?? "verified"}</span>
              </div>
              <span className="text-xs font-bold text-slate-400">KYC</span>
            </div>
          </div>
        </FastwinCard>

        <BankForm />
      </div>
    </AppShell>
  );
}
