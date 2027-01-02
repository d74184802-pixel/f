"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronLeft, Gift, LockKeyhole } from "lucide-react";
import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { api, getApiErrorMessage } from "@/src/api/axios";
import { useAuthStore } from "@/src/store/useAuthStore";
import { routes } from "@/src/config/routes";
import { connectSocket, getSocket } from "@/src/services/socket";

type Task = {code:string;amount:number;enabled:boolean;target:number;progress:number;claimed:boolean;ready:boolean};
type State = {
  daily:number; today:number; reset:number; tasks:Task[]; blocked:boolean; channel:boolean;
  referralPaid:number|null; day:number; checkPaid:{day:number;amount:number}[];
  cycleVolume:number; due:number; pocket:number; depositRequired:boolean;
  config:{enabled:boolean;days:number[];min:number;max:number;minimum:number;requireDeposit:boolean;
    checkMultiplier:number;taskMultiplier:number;referral:{enabled:boolean;amount:number}};
};
const titles = ["Starter Play","Active Player","Pro Player","VIP Grinder","First Recharge Bonus","Join Official Channel","Play your first rounds"];
const money = new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"});
const primary = "rounded-xl bg-[#0095ff] px-3 py-2 text-xs font-bold text-white disabled:opacity-50";
const go = "rounded-xl border border-[#0095ff] px-4 py-2 text-xs font-bold text-sky-700";

export function RewardCenter({checkIn}:{checkIn:boolean}) {
  const [state,setState]=useState<State>();
  const [starter,setStarter]=useState(false);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [revision,reload]=useState(0);
  useEffect(()=>{
    const socket=getSocket();
    const refresh=()=>reload(n=>n+1);
    socket.on("rewards:changed",refresh);
    socket.on("connect",refresh);
    if(!socket.connected) connectSocket();
    return ()=>{
      socket.off("rewards:changed",refresh);
      socket.off("connect",refresh);
    };
  },[]);
  useEffect(()=>{
    const controller=new AbortController();
    let timer:ReturnType<typeof setTimeout>;
    const refresh=()=>reload(n=>n+1);
    api.get<State>("/api/rewards",{signal:controller.signal}).then(({data})=>{
      if(controller.signal.aborted) return;
      setState(data);
      setError("");
      timer=setTimeout(refresh,Math.max(1000,data.reset-Date.now()+100));
    }).catch(err=>{if(!controller.signal.aborted)setError(getApiErrorMessage(err));});
    window.addEventListener("focus",refresh);
    return ()=>{controller.abort();clearTimeout(timer);window.removeEventListener("focus",refresh);};
  },[revision]);

  async function claim(code:string) {
    if(!state || busy) return;
    setBusy(true);
    try {
      const {data}=await api.post<{amount:number;balance:number}>("/api/rewards/claim",{code,today:state.today});
      useAuthStore.getState().applyBalanceFromBackend(data.balance);
      if(data.amount) toast.success(money.format(data.amount)+" added to your playable balance");
    } catch(err){ toast.error(getApiErrorMessage(err)); }
    finally {setBusy(false);reload(n=>n+1);}
  }
  const config=state?.config;
  const unclaimed=state?.tasks.reduce((sum,t)=>sum+(t.ready?t.amount:0),0)??0;
  return <AppShell reserveTabSpace>
    <div className="min-h-0 flex-1 overflow-y-auto bg-white pb-8 text-slate-900">
      <header className="relative bg-[#0095ff] p-3 text-center font-bold text-white">
        <Link aria-label="Home" className="absolute left-3" href={routes.home}><ChevronLeft /></Link>
        {checkIn?"Daily Check-In Rewards":"Task Rewards"}
      </header>
      {error?<div className="p-4" role="alert">{error} <button className={go} onClick={()=>reload(n=>n+1)}>Retry</button></div>
      :!state||!config?<p className="p-4" role="status">Loading rewards…</p>:
      <div className="mx-auto max-w-lg space-y-4 p-3">
        {checkIn ? <>
          <div className="flex items-center gap-3 rounded-2xl bg-sky-50 p-4 text-sm font-semibold text-sky-900">
            <Gift className="shrink-0 text-sky-600" size={32}/>
            {config.enabled?"Check in 7 days in a row to unlock the Mystery Treasure Box!":"Daily check-in is paused."}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[...config.days,0].map((amount,index)=>{
              const day=index+1;
              const paid=state.checkPaid.find(c=>c.day===day);
              const active=config.enabled && day===state.day && !paid;
              return <section key={day} className={ "flex flex-col items-center gap-2 rounded-2xl border p-3 text-center text-xs "+
                (day===7?"col-span-3 ":"")+(paid?"border-emerald-200 bg-emerald-50 text-emerald-700":active?"border-[#0095ff] bg-sky-50 text-sky-800":"border-slate-100 bg-slate-50 text-slate-500")}>
                <h2>Day {day}{day===7?" · Mystery Treasure Box":""}</h2>
                {paid?<CheckCircle2/>:day===7||active?<Gift size={day===7?40:24}/>:<LockKeyhole/>}
                <strong className="text-lg">{paid?"₹"+paid.amount:day===7?"₹"+config.min+" – ₹"+config.max:"₹"+amount}</strong>
                {day===7 && <p>{money.format(state.cycleVolume)} / ₹50 valid play this streak</p>}
                {active?<button disabled={busy} className={primary} onClick={()=>void claim("check")}>Claim Now</button>:paid?"Claimed":"Locked"}
              </section>;
            })}
          </div>
          {state.depositRequired && <Link className="block text-sm font-semibold text-sky-700" href={routes.addMoney}>Recharge ₹{config.minimum}+ to unlock check-in →</Link>}
          <p className="text-sm">Check in before midnight IST. Missing a day resets the streak to Day 1. A new cycle starts after Day 7. {config.requireDeposit && "One confirmed recharge of ₹"+config.minimum+" or more is required."}</p>
        </>:<>
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-sky-50 p-4 text-xs text-sky-900">
            <div>Today’s valid bet volume<strong className="mt-1 block break-all text-lg">{money.format(state.daily)}</strong></div>
            <div>Unclaimed rewards<strong className="mt-1 block break-all text-lg">{money.format(unclaimed)}</strong></div>
          </div>
          <div className="flex rounded-xl bg-slate-100 p-1">{["Daily Tasks","Starter Tasks"].map((label,i)=>
            <button key={label} aria-pressed={starter===!!i} className={"flex-1 rounded-lg py-2 text-sm font-bold "+(starter===!!i?"bg-white text-sky-700 shadow-sm":"text-slate-500")} onClick={()=>setStarter(!!i)}>{label}</button>)}</div>
          {starter && state.blocked && <p role="alert">Starter rewards are unavailable for linked accounts.</p>}
          {state.tasks.map((t,i)=>{
            if((i>=4)!==starter || !t.enabled) return null;
            const channel=i===5&&!state.channel;
            const description=i<4?"Valid bets today":i===4?"Confirmed recharge":i===5?"Open Telegram and complete a recharge":"Settled rounds with ₹10+ staked";
            return <section key={t.code} className="space-y-2 rounded-2xl border border-slate-200 p-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold">{titles[i]} · ₹{t.amount}</h2>
                {t.claimed||starter&&state.blocked?<button disabled className="rounded-lg bg-slate-100 p-2 text-xs">{t.claimed?"Claimed":"Locked"}</button>
                :t.ready?<button disabled={busy} className={primary} onClick={()=>void claim(t.code)}>Claim ₹{t.amount}</button>
                :channel?<a href="https://t.me/fastwinofficialchannnel" target="_blank" rel="noopener noreferrer" onClick={()=>void claim("channel")} className={go}>Go</a>
                :<Link className={go} href={i===4||i===5?routes.addMoney:routes.home}>Go</Link>}
              </div>
              <p className="text-xs text-slate-600">{description} · {i<=4?"₹":""}{t.progress} / {i<=4?"₹":""}{t.target}</p>
              <progress aria-label={titles[i]} className="block h-2 w-full accent-sky-500" value={t.claimed?t.target:Math.min(t.target,t.progress)} max={t.target}/>
            </section>;
          })}
          {starter&&config.referral.enabled&&<section className="rounded-2xl border border-slate-200 p-3 text-sm">
            <strong>First successful referral · ₹{state.referralPaid??config.referral.amount}</strong>
            <p className="my-2 text-xs text-slate-600">Automatically credited on your friend’s first qualifying recharge.</p>
            {state.referralPaid!==null?<span className="text-emerald-700">Credited</span>:<Link className={go+" inline-block"} href={routes.profileReferral}>Go</Link>}
          </section>}
          <p className="text-xs text-slate-600">Claim daily rewards before midnight IST. Only settled bets count. Cancelled and opposing bets are excluded.</p>
        </>}
        <aside className="space-y-1 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
          <strong>Playable rewards {money.format(state.pocket)}</strong>
          <p>Turnover remaining {money.format(state.due)}</p>
          <p>New rewards require {checkIn?config.checkMultiplier:config.taskMultiplier}× play. Unlocked rewards can be withdrawn from 11 AM to 7 PM IST subject to regular withdrawal rules.</p>
        </aside>
      </div>}
    </div>
  </AppShell>;
}
