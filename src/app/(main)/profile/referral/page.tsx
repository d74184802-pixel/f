"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Gift, Target, Users } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { ReferralCard } from "@/src/components/profile/ReferralCard";
import { ReferralCommissionSection } from "@/src/components/profile/ReferralCommissionSection";
import { useReferral } from "@/src/hooks/useReferral";
import { formatCurrency } from "@/src/utils/formatCurrency";

export default function ProfileReferralPage() {
  const router = useRouter();
  const { status, isLoading } = useReferral();

  const requirements = status?.activationRequirements;

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <Button type="button" variant="ghost" className="rounded-xl" icon={<ArrowLeft size={18} />} onClick={() => router.back()}>
            Back
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-black">Referral</h1>
            <p className="mt-1 text-sm text-slate-400">Invite friends after your code is active.</p>
          </div>
        </div>

        <ReferralCard status={status} isLoading={isLoading} />

        {status ? <ReferralCommissionSection status={status} /> : null}

        <section className="glass-card rounded-2xl p-4">
          <div className="mb-4 flex items-center gap-2">
            <Gift className="text-emerald-300" size={18} />
            <h2 className="text-lg font-black text-slate-950 dark:text-white">How it works</h2>
          </div>
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <Target size={18} className="mt-0.5 text-slate-400" />
              <div>
                <p className="font-semibold text-slate-950 dark:text-white">Activate your code</p>
                <p className="mt-1 leading-6 text-slate-400">
                  Reach {formatCurrency(requirements?.minBalance ?? 100)} balance or place your first bet above{" "}
                  {formatCurrency(requirements?.minBetAmount ?? 100)}. Until then, others cannot use your code.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <Users size={18} className="mt-0.5 text-slate-400" />
              <div>
                <p className="font-semibold text-slate-950 dark:text-white">Invite friends</p>
                <p className="mt-1 leading-6 text-slate-400">
                  Once active, share your code at signup. Every user gets their own code — it starts inactive until they
                  meet the same rules.
                </p>
              </div>
            </div>
            {status?.referredBy ? (
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3">
                <p className="font-semibold text-slate-950 dark:text-white">You were referred by</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  {status.referredBy.name}
                  {status.canInviteOthers ? null : " — thank them by playing to unlock your own code."}
                </p>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
