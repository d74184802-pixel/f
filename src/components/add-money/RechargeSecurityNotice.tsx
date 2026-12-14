"use client";

import { useEffect, useRef } from "react";
import { Ban, CircleCheck, CircleX, Shield, TriangleAlert, X } from "lucide-react";

const day = 24 * 60 * 60 * 1000;
const seenThisSession = new Map<string, number>();
const guidelines = [
  { title: "No Unknown Transfers", text: "Never send money to any unknown person.", icon: CircleX, color: "bg-red-100 text-red-600" },
  { title: "Official Site Only", text: "Recharge and withdraw ONLY through our official website.", icon: CircleCheck, color: "bg-emerald-100 text-emerald-700" },
  { title: "Beware of Extra Fees", text: "Never trust anyone asking for extra payments to process your recharge or withdrawal.", icon: TriangleAlert, color: "bg-red-100 text-red-600" },
  { title: "Third-Party Risk", text: "Any transaction made outside our official website is at your own risk.", icon: TriangleAlert, color: "bg-amber-100 text-amber-700" },
];

export function RechargeSecurityNotice({ userId }: { userId: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const key = "recharge-security-notice:" + userId;
    function showIfDue() {
      if (document.hidden || !ref.current || ref.current.open) return;
      let seen = seenThisSession.get(key) ?? 0;
      try {
        const stored = Number(localStorage.getItem(key));
        if (Number.isFinite(stored)) seen = Math.max(seen, stored);
      } catch { /* Session memory also supports browsers that block storage. */ }
      const now = Date.now();
      if (seen > 0 && now >= seen && now - seen < day) return;
      ref.current.showModal();
      seenThisSession.set(key, now);
      try { localStorage.setItem(key, String(now)); } catch { /* Already recorded in memory. */ }
    }
    showIfDue();
    document.addEventListener("visibilitychange", showIfDue);
    return () => document.removeEventListener("visibilitychange", showIfDue);
  }, [userId]);

  return <dialog ref={ref} aria-labelledby="recharge-security-title"
    className="fixed inset-x-0 top-auto bottom-0 mx-auto mb-0 max-h-[92dvh] w-full max-w-[460px] overflow-y-auto overscroll-contain rounded-t-3xl bg-white px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] text-slate-950 shadow-xl backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm">
    <div aria-hidden className="mx-auto h-1 w-10 rounded-full bg-slate-500" />
    <button type="button" aria-label="Close security notice" onClick={()=>ref.current?.close()} className="absolute right-2 top-2 grid size-11 place-items-center text-slate-600"><X size={20}/></button>
    <header className="mt-6 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-red-100 text-red-600"><Shield size={28}/></span>
      <h2 id="recharge-security-title" className="mt-4 text-xl font-bold">SECURITY NOTICE</h2>
      <p className="mt-1 text-xs uppercase text-slate-600">Please review these safety guidelines before proceeding</p>
    </header>
    <div className="my-5 flex gap-2 rounded-lg border border-red-200 border-l-4 border-l-red-500 bg-red-50 p-3">
      <Ban size={17} className="mt-0.5 shrink-0 text-red-600"/>
      <div><h3 className="text-xs font-bold text-red-700">DO NOT SEND MONEY ON TELEGRAM OR WHATSAPP</h3>
      <p className="mt-1 text-sm">Our team NEVER contacts users through Telegram or WhatsApp for payments.</p></div>
    </div>
    <ul className="space-y-2">{guidelines.map(({title,text,icon:Icon,color})=><li key={title} className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <span className={`grid size-9 shrink-0 place-items-center rounded-full ${color}`}><Icon size={19}/></span>
      <div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-sm leading-snug text-slate-600">{text}</p></div>
    </li>)}</ul>
    <p className="my-5 text-center text-xs text-red-700">Your Security Is Our Priority! Stay Safe &amp; Beware of Fraud.</p>
    <button type="button" onClick={()=>ref.current?.close()} className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white">I Understand &amp; Continue</button>
  </dialog>;
}
