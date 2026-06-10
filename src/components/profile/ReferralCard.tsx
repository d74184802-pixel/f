"use client";

import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Copy, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import type { ReferralStatus } from "@/src/types/referral.types";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { ReferralCommissionSection } from "@/src/components/profile/ReferralCommissionSection";
import { ReferralCountBadge } from "@/src/components/profile/ReferralCountBadge";
import { routes } from "@/src/config/routes";

interface ReferralCardProps {
  status: ReferralStatus | null;
  isLoading?: boolean;
  detailsHref?: string;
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

  if (!status || !status.canInviteOthers) {
    return null;
  }

  const referredUserCount = status.referredUserCount ?? status.invitedCount;

  return (
    <section className="glass-card rounded-2xl p-4">
      <div className="mb-4">
        <h2 className="text-lg font-black text-slate-950 dark:text-white">Invite & Earn</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Share your referral code with friends and earn commission on their play.
        </p>
      </div>

      <InviteCodeBlock code={status.referralCode} />

      <div className="mt-4">
        <ReferralCountBadge count={referredUserCount} compact />
      </div>

      {status.earnings.totalEarned > 0 ? (
        <p className="mt-2 text-sm font-semibold text-emerald-600 dark:text-emerald-300">
          Referral earnings: {formatCurrency(status.earnings.totalEarned)}
        </p>
      ) : null}

      {status.referredBy ? (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          Referred by <span className="font-semibold text-slate-800 dark:text-slate-200">{status.referredBy.name}</span>
        </p>
      ) : null}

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
