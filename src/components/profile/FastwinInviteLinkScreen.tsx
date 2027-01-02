"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ChevronLeft,
  Link2,
  UserCircle,
  CreditCard,
  CheckCircle,
} from "lucide-react";
import { ReferralHistory } from "./ReferralHistory";
import { BrandMark } from "@/src/components/common/BrandMark";
import { Loader } from "@/src/components/common/Loader";
import type { ReferralStatus } from "@/src/types/referral.types";
import { buildReferralSignupLink } from "@/src/utils/referralLink";

interface FastwinInviteLinkScreenProps {
  status: ReferralStatus | null;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function FastwinInviteLinkScreen({
  status,
  isLoading,
  error,
  onRetry,
}: FastwinInviteLinkScreenProps) {
  const router = useRouter();

  const inviteLink = status?.referralCode
    ? buildReferralSignupLink(status.referralCode)
    : "";
  const inviteeReward = status?.signupBonus ?? 20;
  const referrerReward = status?.referrerBonus ?? 150;

  async function handleCopyAndShare(): Promise<void> {
    if (!inviteLink) {
      toast.error("Referral link is not available yet");
      return;
    }

    try {
      await navigator.clipboard.writeText(inviteLink);
      toast.success("Invite link copied");
    } catch {
      toast.error("Could not copy the link");
      return;
    }

    if (typeof navigator.share !== "function") {
      return;
    }

    try {
      await navigator.share({
        title: "Fastwin Invite Link",
        url: inviteLink,
      });
    } catch {
      // User dismissed the share sheet — link is already copied.
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <header className="bg-[#008dff] px-2 pt-[env(safe-area-inset-top)] text-white">
        <div className="relative flex h-10 items-center justify-center">
          <button
            type="button"
            onClick={() => router.back()}
            className="absolute left-0 grid h-9 w-9 place-items-center rounded-full transition active:bg-white/15"
            aria-label="Go back"
          >
            <ChevronLeft size={24} strokeWidth={2} />
          </button>
          <h1 className="text-base font-semibold">Invite Link</h1>
        </div>
      </header>

      <div className="flex flex-1 flex-col">
        <section className="bg-white px-2 pb-2 pt-1 text-center">
          {!status && (isLoading || !error) ? (
            <div className="flex justify-center py-10">
              <Loader />
            </div>
          ) : !status ? (
            <div role="alert" className="py-8 text-sm leading-6 text-slate-500">
              <p>{error ?? "Could not load your referral details."}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 rounded-lg bg-[#0099f2] px-5 py-2 font-bold text-white"
              >
                Try again
              </button>
            </div>
          ) : !status.canInviteOthers ? (
            <p className="py-8 text-sm leading-6 text-slate-500">
              Referral invites are not available on your account right now.
            </p>
          ) : !inviteLink ? (
            <div role="alert" className="py-8 text-sm leading-6 text-slate-500">
              <p>Your referral link is unavailable. Please try again.</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 rounded-lg bg-[#0099f2] px-5 py-2 font-bold text-white"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm leading-5 text-[#777]">
                *The invitee will get ₹{inviteeReward} reward
              </p>
              <p className="mt-1 text-sm leading-5 text-[#777]">
                My invite link
              </p>

              <div className="mt-1 border border-[#a7a7a7] bg-white px-1 py-1">
                <p className="truncate text-left text-sm text-[#777]">
                  {inviteLink}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyAndShare()}
                className="mt-3 w-full rounded-lg bg-gradient-to-b from-[#ffb900] to-[#ff9800] px-3 py-2.5 text-base font-bold text-white shadow-[0_3px_8px_rgba(150,105,0,0.3)] transition active:scale-[0.98]"
              >
                Copy link and share
              </button>

              <p className="mt-2 text-justify text-xs leading-[1.2] text-[#888]">
                Fastwin&apos;s rules and regulations prohibit multiple accounts.
                You may be blocked if you create multiple accounts or conduct
                suspicious activities.
              </p>
            </>
          )}
        </section>

        <ReferralHistory status={status} />
        {referrerReward > 0 && <div className="relative flex min-h-[27rem] flex-1 flex-col bg-[#075cb3] text-white">
          <div
            className="absolute left-0 top-0 h-[4.75rem] w-[45%] bg-white"
            style={{ clipPath: "polygon(0 0, 100% 0, 78% 100%, 0 100%)" }}
          >
            <div className="absolute bottom-3 left-4">
              <BrandMark href={null} size="md" />
            </div>
          </div>

          <div className="flex flex-1 flex-col items-center px-4 pb-4 pt-[8.5rem] text-center">
            <h2 className="text-[1.65rem] font-extrabold leading-[1.05] tracking-tight">
              Refer and Earn
              <br />A Fortune
            </h2>

            <div className="relative mx-auto mt-10 flex min-h-[8.5rem] items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute left-0 h-[8.5rem] w-[8.5rem] bg-[#3996e8]"
                style={{
                  clipPath:
                    "polygon(16% 0, 68% 0, 100% 38%, 100% 63%, 68% 100%, 16% 100%, 0 82%, 0 18%)",
                }}
              />
              <div className="relative pl-6 text-center">
                <p className="text-[3.6rem] font-black leading-none tracking-tight">
                  ₹{referrerReward}
                </p>
                <p className="text-xl font-bold leading-tight">Per Referral</p>
              </div>
            </div>
            <div className="mt-auto flex flex-col items-center gap-4 pt-12 text-sm font-bold text-white">
              <div className="flex items-center gap-3">
                <Link2 size={24} strokeWidth={2.5} />
                <span>Send your unique referral link</span>
              </div>

              <div className="flex items-center gap-3">
                <UserCircle size={24} strokeWidth={2.5} />
                <span>Your friend registers using your link</span>
              </div>

              <div className="flex items-center gap-3">
                <CreditCard size={24} strokeWidth={2.5} />
                <span>Their first deposit is confirmed</span>
              </div>

              <div className="flex items-center gap-3">
                <CheckCircle size={24} strokeWidth={2.5} />
                <span>You receive ₹{referrerReward}</span>
              </div>

              <span className="mt-6 text-sm font-semibold text-white/50">
                Fastwin
              </span>
            </div>
          </div>
        </div>}
      </div>
    </div>
  );
}
