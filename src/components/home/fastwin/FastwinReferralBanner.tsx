"use client";

import { PeopleReferralIcon3D } from "@/src/components/home/fastwin/FastwinIcons3D";
import { BrandMark } from "@/src/components/common/BrandMark";

interface FastwinReferralBannerProps {
  onRefer: () => void;
}

export function FastwinReferralBanner({ onRefer }: FastwinReferralBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#2dd4bf] via-[#22d3ee] to-[#38bdf8] p-2.5 text-white shadow-[0_4px_16px_rgba(34,211,238,0.22)]">
      <div className="flex items-start justify-between gap-1.5">
        <PeopleReferralIcon3D size={36} />
        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-black tracking-wide text-[#0d9488] shadow-sm">
          <BrandMark href={null} size="sm" />
        </span>
      </div>

      <p className="mt-1.5 text-[11px] font-semibold leading-snug">
        Refer a friend and earn <span className="font-black">200</span> bonus
        for each legitimate invite you send.
      </p>

      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <span className="inline-block rounded-sm bg-black px-1.5 py-px text-[8px] font-black uppercase tracking-wider text-yellow-300 shadow-md">
            Register now!
          </span>
          <p className="text-[10px] leading-snug text-white/95">
            Upon invitation, the invitee will receive a reward of{" "}
            <span className="font-black">20</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefer}
          className="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-black text-white shadow-[0_4px_12px_rgba(14,116,144,0.3)] transition active:scale-95"
          style={{
            background:
              "linear-gradient(180deg, #7dd3fc 0%, #22d3ee 35%, #0891b2 100%)",
            boxShadow:
              "inset 0 1px 6px rgba(255,255,255,0.5), inset 0 -2px 6px rgba(0,0,0,0.1), 0 4px 12px rgba(14,116,144,0.3)",
          }}
        >
          Refer Now
        </button>
      </div>
    </section>
  );
}
