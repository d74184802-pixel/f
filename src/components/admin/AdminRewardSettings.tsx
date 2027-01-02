"use client";

import { useState } from "react";
import { api, getApiErrorMessage } from "@/src/api/axios";

type Task={enabled:boolean;target:number;amount:number};
type Plan={enabled:boolean;requireDeposit:boolean;minimum:number;days:number[];min:number;max:number;checkMultiplier:number;taskMultiplier:number;daily:Task[];starter:Task[];referral:{enabled:boolean;amount:number}};
const url="/api/admin/rewards";

export function AdminRewardSettings(){
  const [plan,setPlan]=useState<Plan>();
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function request(update?:Plan){
    if(busy)return;
    setBusy(true);
    setMessage("");
    try {
      const response=update?await api.put<Plan>(url,update):await api.get<Plan>(url);
      setPlan(response.data);
      if(update)setMessage("Rewards saved");
    } catch(err){setMessage(getApiErrorMessage(err));}
    finally{setBusy(false);}
  }
  function field(label:string,value:number,change:(v:number)=>void,step=1){
    return <label className="flex items-center justify-between gap-2 py-1">{label}
      <input type="number" className="w-24 rounded border p-2" required min={1} step={step} value={value||""} onChange={e=>change(Number(e.target.value))}/>
    </label>;
  }
  function toggle(label:string,value:boolean,change:(v:boolean)=>void){
    return <label className="flex items-center gap-2 py-2 font-semibold"><input type="checkbox" checked={value} onChange={e=>change(e.target.checked)}/>{label}</label>;
  }
  return <details className="rounded-lg border bg-white p-3 text-sm" onToggle={e=>{if(e.currentTarget.open&&!plan)void request();}}>
    <summary className="cursor-pointer font-bold text-sky-700">Task rewards & daily check-in</summary>
    {plan&&<form onSubmit={e=>{e.preventDefault();void request(plan);}}>
      <fieldset disabled={busy} className="space-y-2">
        {toggle("Enable check-in",plan.enabled,enabled=>setPlan({...plan,enabled}))}
        {toggle("Require confirmed recharge",plan.requireDeposit,requireDeposit=>setPlan({...plan,requireDeposit}))}
        {field("Minimum recharge ₹",plan.minimum,minimum=>setPlan({...plan,minimum}))}
        {field("Check-in turnover ×",plan.checkMultiplier,checkMultiplier=>setPlan({...plan,checkMultiplier}),0.01)}
        {plan.days.map((amount,i)=><div key={i}>{field("Day "+(i+1)+" ₹",amount,n=>setPlan({...plan,days:plan.days.map((v,j)=>i===j?n:v)}))}</div>)}
        {field("Day 7 minimum ₹",plan.min,min=>setPlan({...plan,min}))}
        {field("Day 7 maximum ₹",plan.max,max=>setPlan({...plan,max}))}
        <p className="rounded-lg bg-sky-50 p-3 text-sky-900">
          Weekly total ₹{plan.days.reduce((sum,n)=>sum+n,plan.min)}–₹{plan.days.reduce((sum,n)=>sum+n,plan.max)}.
          Changes apply to unclaimed days. Daily tasks have a separate ₹96 limit.
        </p>
        {field("Task turnover ×",plan.taskMultiplier,taskMultiplier=>setPlan({...plan,taskMultiplier}),0.01)}
        {(["daily","starter"] as const).map(group=>plan[group].map((task,i)=>{
          function edit(patch:Partial<Task>){
            if(plan)setPlan({...plan,[group]:plan[group].map((t,j)=>i===j?{...t,...patch}:t)});
          }
          return <div key={group+i} className="border-t">
            {toggle(group==="daily"?"Daily tier "+(i+1):["Recharge","Official channel","Settled rounds"][i],task.enabled,enabled=>edit({enabled}))}
            {field("Reward ₹",task.amount,amount=>edit({amount}))}
            {field(group==="daily"?"Volume ₹":["Deposit ₹","Recharge count","Rounds"][i],task.target,target=>edit({target}))}
          </div>;
        }))}
        {toggle("First-deposit referral bonus (all invites)",plan.referral.enabled,enabled=>setPlan({...plan,referral:{...plan.referral,enabled}}))}
        {field("Referral bonus ₹",plan.referral.amount,amount=>setPlan({...plan,referral:{...plan.referral,amount}}))}
        <button className="w-full rounded-lg bg-sky-600 p-3 font-bold text-white">Save reward settings</button>
      </fieldset>
    </form>}
    <p role="status">{busy?"Please wait…":message}</p>
  </details>;
}
