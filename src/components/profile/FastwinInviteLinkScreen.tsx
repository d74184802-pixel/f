"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ChevronLeft, Crown, Gift, Link2, Users } from "lucide-react";
import { Loader } from "@/src/components/common/Loader";
import type { ReferralStatus } from "@/src/types/referral.types";
import { buildReferralSignupLink } from "@/src/utils/referralLink";

interface FastwinInviteLinkScreenProps { status: ReferralStatus | null; isLoading?: boolean; }

export function FastwinInviteLinkScreen({ status, isLoading }: FastwinInviteLinkScreenProps) {
  const router = useRouter();
  const inviteLink = status?.referralCode ? buildReferralSignupLink(status.referralCode) : "";
  async function share() {
    if (!inviteLink) return toast.error("Referral link is not available yet");
    try { await navigator.clipboard.writeText(inviteLink); toast.success("Invite link copied"); } catch { return toast.error("Could not copy the link"); }
    if (typeof navigator.share === "function") try { await navigator.share({ title: "Fiewin Invite Link", url: inviteLink }); } catch {}
  }
  return <div className="flex min-h-full flex-col bg-[#f8fafc]">
    <header className="bg-gradient-to-r from-[#1769ee] to-[#7641df] px-3 pb-3 pt-[calc(.65rem+env(safe-area-inset-top))] text-white shadow-sm"><div className="relative flex items-center justify-center"><button onClick={() => router.back()} className="absolute left-0 grid h-9 w-9 place-items-center rounded-full" aria-label="Go back"><ChevronLeft size={28} strokeWidth={2.5}/></button><h1 className="text-lg font-black tracking-wide">Invite &amp; Earn</h1></div></header>
    <div className="space-y-3 px-3 py-3">
      <section className="rounded-xl bg-white p-4 shadow-[0_2px_7px_rgba(15,23,42,.14)]"><div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600"><Users size={18}/></span><div><p className="text-[11px] font-bold tracking-wide text-slate-500">AGENT BALANCE</p><p className="text-[11px] text-emerald-500">● Active</p></div><button className="ml-auto rounded-lg bg-gradient-to-r from-[#1767ee] to-[#7a35e8] px-5 py-2.5 text-sm font-black text-white shadow-md">Withdraw</button></div><p className="mt-2 text-[1.65rem] font-black leading-none text-slate-900">₹0.00</p></section>
      <section className="overflow-hidden rounded-xl border-2 border-[#d08b00] bg-gradient-to-br from-[#704000] to-[#a66305] p-2.5 text-white shadow-[0_5px_12px_rgba(120,79,0,.28)]"><div className="flex items-center justify-between text-[10px] font-black"><span className="rounded border border-yellow-200/60 px-1.5 py-0.5"><Crown className="mr-1 inline" size={11}/>PREMIUM</span><span className="text-sm underline decoration-yellow-300 underline-offset-2">Daily Salary</span><span className="rounded border border-yellow-200/60 px-1.5 py-0.5">♛ VIP</span></div><div className="mt-2 flex items-center gap-2 rounded-md bg-[#fbebc6] p-2 text-[#a94d00]"><span className="grid h-6 w-6 place-items-center rounded bg-[#ffbd13] font-black shadow">₹</span><p className="text-[11px] font-bold leading-tight">Earn up to<br/><b>₹7,50,000</b></p><span className="ml-auto text-[9px]">♛ VIP Benefits</span></div><button className="mt-2 w-full rounded-md bg-[#ffca1b] py-2 text-[10px] font-black text-[#704000]">VIEW PREMIUM DETAILS&nbsp; →</button></section>
      <section className="grid grid-cols-2 overflow-hidden rounded-lg bg-white shadow-[0_2px_7px_rgba(15,23,42,.11)]"><div className="border-r border-slate-100 p-3"><p className="text-[11px] text-slate-500">♣ Invited Today</p><b className="mt-1 block text-slate-900">{status?.invitedCount ?? 0}</b><span className="text-[10px] text-slate-500">Total 0</span></div><div className="p-3"><p className="text-[11px] text-slate-500">▣ Today&apos;s Income</p><b className="mt-1 block text-slate-900">₹0.00</b><span className="text-[10px] text-slate-500">Total ₹0.00</span></div></section>
      <section className="grid grid-cols-3 gap-2"><button className="rounded-lg bg-[#ff6816] py-2.5 text-xs font-black text-white"><Gift className="mr-1 inline" size={15}/>Privileges</button><button onClick={() => void share()} className="rounded-lg bg-[#13bb68] py-2.5 text-xs font-black text-white"><Link2 className="mr-1 inline" size={15}/>My Links</button><button className="rounded-lg bg-[#3d47d8] py-2.5 text-xs font-black text-white">✦ Ranking</button></section>
      <button onClick={() => void share()} className="relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-[#79aaf7] to-[#9d7df2] px-5 py-4 text-left text-white shadow-md"><span className="absolute right-6 top-3 text-4xl text-violet-400">♦</span><Gift className="absolute left-4 top-7 text-yellow-300" size={25}/><p className="ml-10 text-lg font-black leading-5">Refer a friend<br/>Get <span className="text-fuchsia-500">₹200 instantly</span></p><p className="ml-10 mt-1 text-[10px] text-blue-500">Earn lakhs daily</p></button>
      {isLoading && !status ? <div className="py-2 text-center"><Loader /></div> : null}
    </div>
  </div>;
}
