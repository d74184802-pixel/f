"use client";

import { useRouter } from "next/navigation";
import { BadgePercent, Copy, Edit3, LogOut, Phone, ShieldCheck, UserRound, UserSquare2 } from "lucide-react";
import toast from "react-hot-toast";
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

  async function copyUserId(): Promise<void> {
    if (!user?.id) return;
    await navigator.clipboard.writeText(user.id);
    toast.success("User ID copied");
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-3xl font-black">Profile</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Manage your payout profile, theme, and referrals.</p>
        </div>
        <section className="glass-card rounded-2xl p-4">
          <div className="flex items-center gap-4">
            <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-300 to-violet-400 text-slate-950 shadow-[0_0_32px_rgba(16,185,129,0.2)]">
              <UserRound size={34} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xl font-black text-slate-950 dark:text-white">{user?.name ?? "Player"}</h2>
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Phone size={15} />
                {user?.phone ?? "Add phone number"}
              </p>
              <p className="mt-1 flex min-w-0 items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <span className="truncate">
                  user ID: <span className="font-mono text-xs">{user?.id ?? "—"}</span>
                </span>
                {user?.id ? (
                  <button
                    type="button"
                    onClick={() => void copyUserId()}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-white/10 dark:hover:text-white"
                    aria-label="Copy user ID"
                  >
                    <Copy size={14} />
                  </button>
                ) : null}
              </p>
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                <ShieldCheck size={16} />
                {user?.kycStatus ?? "verified"} profile
              </p>
            </div>
          </div>
          <div className="mt-5">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="w-full rounded-xl"
              icon={<Edit3 size={16} />}
              onClick={() => router.push(routes.profileEdit)}
            >
              Edit profile
            </Button>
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
