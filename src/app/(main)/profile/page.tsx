"use client";

import { useRouter } from "next/navigation";
import { BadgePercent, Edit3, LogOut, Phone, ShieldCheck, UserRound, UserSquare2 } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { ThemeSwitcher } from "@/src/components/common/ThemeSwitcher";
import { ReferralCard } from "@/src/components/profile/ReferralCard";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useReferral } from "@/src/hooks/useReferral";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isLoading = useAuthStore((state) => state.isLoading);
  const { status: referralStatus, isLoading: isReferralLoading } = useReferral();

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-3xl font-black">Profile</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Manage your payout profile, theme, and referrals.</p>
        </div>
        <section className="glass-card rounded-2xl p-4">
          <div className="flex items-center gap-4">
            <div className="relative grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-300 to-violet-400 text-slate-950 shadow-[0_0_32px_rgba(16,185,129,0.2)]">
              <UserRound size={34} />
              <span className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-slate-950 text-white dark:border-slate-900">
                <Edit3 size={14} />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xl font-black text-slate-950 dark:text-white">{user?.name ?? "Player"}</h2>
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Phone size={15} />
                {user?.phone ?? "Add phone number"}
              </p>
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                <ShieldCheck size={16} />
                {user?.kycStatus ?? "verified"} profile
              </p>
            </div>
          </div>
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white/70 p-3 dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
                <p className="mt-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-200">{user?.email ?? "player@bigwin.app"}</p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="rounded-xl"
                icon={<Edit3 size={16} />}
                onClick={() => router.push(routes.profileEdit)}
              >
                Edit
              </Button>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-xl"
              icon={<UserSquare2 size={18} />}
              onClick={() => router.push(routes.profileAccountDetails)}
            >
              Account details
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="rounded-xl"
              icon={<BadgePercent size={18} />}
              onClick={() => router.push(routes.profileReferral)}
            >
              Referral
            </Button>
          </div>
        </section>
        {/* <BankForm /> */}
        <ThemeSwitcher />
        <ReferralCard status={referralStatus} isLoading={isReferralLoading} detailsHref={routes.profileReferral} />
        <Button
          type="button"
          variant="ghost"
          className="w-full rounded-xl text-red-500 hover:bg-red-500/10 dark:text-red-400"
          icon={<LogOut size={18} />}
          isLoading={isLoading}
          onClick={() => void logout()}
        >
          Log out
        </Button>
      </div>
    </AppShell>
  );
}
