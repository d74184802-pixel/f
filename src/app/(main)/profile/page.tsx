"use client";

import Link from "next/link";
import {
  BadgePercent,
  ChevronRight,
  Copy,
  Edit3,
  History,
  LogOut,
  Phone,
  Settings,
  ShieldCheck,
  UserRound,
  UserSquare2,
  Wallet,
} from "lucide-react";
import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { TelegramCommunityCard } from "@/src/components/home/TelegramCommunityCard";
import { ThemeSwitcher } from "@/src/components/common/ThemeSwitcher";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { formatCurrency } from "@/src/utils/formatCurrency";

const MENU_ITEMS = [
  { icon: Edit3, label: "Edit profile", href: routes.profileEdit },
  { icon: UserSquare2, label: "Account details", href: routes.profileAccountDetails },
  { icon: BadgePercent, label: "Referral & invite", href: routes.profileReferral },
  { icon: Wallet, label: "Wallet", href: routes.wallet },
  { icon: History, label: "Game history", href: routes.history },
  { icon: Settings, label: "Settings", href: routes.settings },
] as const;

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isLoading = useAuthStore((state) => state.isLoading);

  const role = useAuthStore((state) => state.role);
  const queue = role === "agent"
    ? { icon: Wallet, label: "Recharge requests", href: routes.transfer }
    : role === "withdraw_agent"
      ? { icon: Wallet, label: "Withdrawal requests", href: routes.withdraw }
      : null;
  const menuItems = queue ? [queue, ...MENU_ITEMS] : MENU_ITEMS;

  const balance = user?.balance ?? 0;

  async function copyUserId(): Promise<void> {
    if (!user?.publicId) return;
    await navigator.clipboard.writeText(String(user.publicId));
    toast.success("User ID copied");
  }

  return (
    <AppShell>
      <div className="space-y-4 pb-2">
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#38bdf8] via-[#0ea5e9] to-[#0284c7] p-4 text-white shadow-[0_10px_28px_rgba(14,165,233,0.35)]">
          <div className="flex items-center gap-3">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/20 text-white backdrop-blur-sm">
              <UserRound size={30} />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-black">{user?.name ?? "Player"}</h1>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/80">
                <Phone size={13} />
                {user?.phone ?? "Add phone number"}
              </p>
              <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-white/70">
                <span className="truncate font-mono">ID: {user?.publicId ?? "—"}</span>
                {user?.publicId ? (
                  <button
                    type="button"
                    onClick={() => void copyUserId()}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-md transition hover:bg-white/15"
                    aria-label="Copy user ID"
                  >
                    <Copy size={12} />
                  </button>
                ) : null}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">Balance</p>
              <p className="mt-0.5 text-2xl font-black">{formatCurrency(balance)}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
              <ShieldCheck size={14} />
              {user?.kycStatus ?? "verified"}
            </span>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-slate-50 ${
                  index > 0 ? "border-t border-slate-100" : ""
                }`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-600">
                  <Icon size={18} />
                </span>
                <span className="flex-1 text-sm font-bold text-slate-900">{item.label}</span>
                <ChevronRight size={18} className="shrink-0 text-slate-300" />
              </Link>
            );
          })}
        </section>

        <TelegramCommunityCard />
        <ThemeSwitcher />

        <button
          type="button"
          disabled={isLoading}
          onClick={() => void logout()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-3 text-sm font-bold text-red-600 transition active:scale-[0.99] disabled:opacity-50"
        >
          {isLoading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-400 border-t-transparent" />
          ) : (
            <LogOut size={18} />
          )}
          Log out
        </button>
      </div>
    </AppShell>
  );
}
