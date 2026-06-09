"use client";

import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Copy, Lock, Share2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import type { ReferralStatus } from "@/src/types/referral.types";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { ReferralCommissionSection } from "@/src/components/profile/ReferralCommissionSection";
import { routes } from "@/src/config/routes";

interface ReferralCardProps {
  status: ReferralStatus | null;
  isLoading?: boolean;
  detailsHref?: string;
}

function ActivationProgress({ status }: { status: ReferralStatus }) {
  const { activationRequirements: req } = status;
  const balanceProgress = Math.min(100, (req.currentBalance / req.minBalance) * 100);
  const balanceMet = req.currentBalance >= req.minBalance;
  const betMet = req.hasQualifyingBet;

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3">
        <div className="flex items-start gap-2">
          <Lock className="mt-0.5 shrink-0 text-amber-500 dark:text-amber-300" size={18} />
          <div>
            <p className="font-semibold text-slate-950 dark:text-white">Referral code locked</p>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Activate your code to invite friends. Reach either milestone below — balance of{" "}
              {formatCurrency(req.minBalance)} or your first bet above {formatCurrency(req.minBetAmount)}.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 dark:border-white/10">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500 dark:text-slate-400">Wallet balance</span>
          <span className={balanceMet ? "font-bold text-emerald-600 dark:text-emerald-300" : "font-semibold"}>
            {formatCurrency(req.currentBalance)} / {formatCurrency(req.minBalance)}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${balanceProgress}%` }}
          />
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 dark:border-white/10">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500 dark:text-slate-400">First bet above {formatCurrency(req.minBetAmount)}</span>
          <span className={betMet ? "font-bold text-emerald-600 dark:text-emerald-300" : "font-semibold text-slate-500"}>
            {betMet ? "Done" : "Pending"}
          </span>
        </div>
      </div>

      {status.referredBy ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Referred by <span className="font-semibold text-slate-800 dark:text-slate-200">{status.referredBy.name}</span>
        </p>
      ) : null}
    </div>
  );
}

function buildReferralSignupLink(code: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}${routes.signup}?ref=${encodeURIComponent(code)}`;
}

function InviteCodeBlock({ code }: { code: string }) {
  const inviteLink = buildReferralSignupLink(code);
  const inviteMessage = `Join me on BigWin Color Trading. Sign up with my referral link: ${inviteLink}`;

  async function copyInviteLink(): Promise<void> {
    await navigator.clipboard.writeText(inviteLink);
    toast.success("Referral link copied");
  }

  async function shareInvite(): Promise<void> {
    if (navigator.share) {
      await navigator.share({
        title: "BigWin Referral",
        text: inviteMessage,
        url: inviteLink,
      });
      return;
    }

    await navigator.clipboard.writeText(inviteLink);
    toast.success("Referral link copied");
  }

  return (
    <>
      <motion.div
        whileTap={{ scale: 0.99 }}
        className="rounded-2xl border border-dashed border-emerald-400/60 bg-emerald-400/10 p-4 text-center"
      >
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-600 dark:text-emerald-300">Referral Code</p>
        <p className="mt-2 text-3xl font-black tracking-[0.18em] text-slate-950 dark:text-white">{code}</p>
      </motion.div>
      <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{inviteMessage}</p>
      <div className="mt-4 flex gap-2">
        <Button type="button" className="flex-1 rounded-xl" variant="secondary" icon={<Copy size={18} />} onClick={copyInviteLink}>
          Copy
        </Button>
        <Button type="button" className="flex-1 rounded-xl" icon={<Share2 size={18} />} onClick={shareInvite}>
          Share
        </Button>
      </div>
    </>
  );
}

export function ReferralCard({ status, isLoading, detailsHref }: ReferralCardProps) {
  const router = useRouter();

  if (isLoading && !status) {
    return (
      <section className="glass-card flex justify-center rounded-2xl p-8">
        <Loader />
      </section>
    );
  }

  if (!status) {
    return null;
  }

  const canInvite = status.canInviteOthers;

  return (
    <section className="glass-card rounded-2xl p-4">
      <div className="mb-4">
        <h2 className="text-lg font-black text-slate-950 dark:text-white">Invite & Earn</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {canInvite
            ? "Share your referral code with friends."
            : "Complete activation to unlock your referral code."}
        </p>
      </div>

      {canInvite ? (
        <>
          <InviteCodeBlock code={status.referralCode} />
          {status.invitedCount > 0 ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <Users size={16} />
              {status.invitedCount} friend{status.invitedCount === 1 ? "" : "s"} joined with your code
            </p>
          ) : null}
          {status.earnings.totalEarned > 0 ? (
            <p className="mt-2 text-sm font-semibold text-emerald-600 dark:text-emerald-300">
              Referral earnings: {formatCurrency(status.earnings.totalEarned)}
            </p>
          ) : null}
        </>
      ) : (
        <ActivationProgress status={status} />
      )}

      <div className="mt-4">
        <ReferralCommissionSection status={status} compact />
      </div>

      {detailsHref ? (
        <Button type="button" className="mt-3 w-full rounded-xl" variant="ghost" onClick={() => router.push(detailsHref)}>
          View referral details
        </Button>
      ) : null}
    </section>
  );
}
