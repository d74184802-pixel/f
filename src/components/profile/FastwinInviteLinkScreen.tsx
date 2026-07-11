"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ChevronLeft, Link2 } from "lucide-react";
import { Loader } from "@/src/components/common/Loader";
import type { ReferralStatus } from "@/src/types/referral.types";
import { buildReferralSignupLink } from "@/src/utils/referralLink";

interface FastwinInviteLinkScreenProps {
  status: ReferralStatus | null;
  isLoading?: boolean;
}

export function FastwinInviteLinkScreen({ status, isLoading }: FastwinInviteLinkScreenProps) {
  const router = useRouter();

  const inviteLink = status?.referralCode ? buildReferralSignupLink(status.referralCode) : "";
  const inviteeReward = status?.signupBonus ?? 20;
  const referrerReward = status?.referrerBonus ?? 100;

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
        title: "Fiewin Invite Link",
        url: inviteLink,
      });
    } catch {
      // User dismissed the share sheet — link is already copied.
    }
  }

  return (
    <div className="flex min-h-full flex-col bg-white">
      <header className="bg-[#0099f2] px-3 pb-4 pt-[calc(0.75rem+env(safe-area-inset-top))] text-white">
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={() => router.back()}
            className="absolute left-0 grid h-9 w-9 place-items-center rounded-full transition active:bg-white/15"
            aria-label="Go back"
          >
            <ChevronLeft size={28} strokeWidth={2.5} />
          </button>
          <h1 className="text-lg font-black tracking-wide">Invite Link</h1>
        </div>
      </header>

      <div className="flex flex-1 flex-col">
        <section className="bg-white px-5 pb-8 pt-6 text-center">
          {isLoading && !status ? (
            <div className="flex justify-center py-10">
              <Loader />
            </div>
          ) : !status?.canInviteOthers ? (
            <p className="py-8 text-sm leading-6 text-slate-500">
              Referral invites are not available on your account right now.
            </p>
          ) : (
            <>
              <p className="text-sm text-slate-500">
                *The invitee will get <span className="font-bold text-slate-700">₹{inviteeReward}</span> reward
              </p>
              <p className="mt-4 text-sm font-medium text-slate-600">My invite link</p>

              <div className="mx-auto mt-3 max-w-[18rem] rounded-lg border border-slate-300 bg-white px-3 py-2.5">
                <p className="truncate text-center text-[11px] font-medium text-slate-800">{inviteLink}</p>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyAndShare()}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#ff8a1f] via-[#ffb347] to-[#ffd24d] px-4 py-3.5 text-base font-black text-white shadow-[0_8px_20px_rgba(255,138,31,0.35)] transition active:scale-[0.98]"
              >
                Copy link and share
              </button>

              <p className="mt-5 text-left text-[11px] leading-5 text-slate-400">
                Fiewin&apos;s rules and regulations prohibit multiple accounts. You may be blocked if you create
                multiple accounts or conduct suspicious activities.
              </p>
            </>
          )}
        </section>

        <div className="relative bg-[#005eb8]">
          <div
            className="absolute -top-10 left-0 right-0 h-10 bg-white"
            style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 0)" }}
          />

          <div className="relative px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-2">
            <div className="absolute -top-6 left-5 bg-white px-1">
              <span className="text-[1.35rem] font-black tracking-tight text-slate-900">
                Fie<span className="text-emerald-500">w</span>
                <span className="text-rose-500">in</span>
              </span>
            </div>

            <div className="pt-10 text-center text-white">
              <h2 className="text-[1.65rem] font-black leading-tight tracking-tight">
                Refer and Earn
                <br />
                A Fortune
              </h2>

              <div className="mx-auto mt-6 flex justify-center">
                <div
                  className="relative flex min-w-[9.5rem] flex-col items-center justify-center px-6 py-5 text-white"
                  style={{
                    clipPath: "polygon(12% 0%, 88% 0%, 100% 50%, 88% 100%, 12% 100%, 0% 50%)",
                    background: "linear-gradient(180deg, rgba(125,211,252,0.95) 0%, rgba(56,189,248,0.85) 100%)",
                  }}
                >
                  <p className="text-4xl font-black leading-none">₹{referrerReward}</p>
                  <p className="mt-1 text-sm font-bold tracking-wide">Per Referral</p>
                </div>
              </div>

              <div className="mt-10 flex items-center justify-center gap-2 border-t border-white/20 pt-4 text-sm font-semibold text-white/95">
                <Link2 size={18} strokeWidth={2.25} />
                <span>Send your unique referral link</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
