"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Wallet } from "lucide-react";
import clsx from "clsx";
import { api } from "@/src/api/axios";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { AppShell } from "@/src/components/layout/AppShell";
import { RechargeSecurityNotice } from "@/src/components/add-money/RechargeSecurityNotice";
import { SecurityDepositForm } from "@/src/components/add-money/SecurityDepositForm";
import { AddMoneyHistoryList } from "@/src/components/add-money/AddMoneyHistoryList";
import { BottomSheet } from "@/src/components/common/BottomSheet";
import { useAddMoneyStore } from "@/src/store/useAddMoneyStore";
import { useAuthStore } from "@/src/store/useAuthStore";
import { formatCurrency } from "@/src/utils/formatCurrency";

const paymentApps = [
  { name: "PhonePe", scheme: "phonepe://pay", androidPackage: "com.phonepe.app", icon: "/images/upi-phonepe.jpg" },
  { name: "Paytm", scheme: "paytmmp://pay", androidPackage: "net.one97.paytm", icon: "/images/upi-paytm.jpg" },
  { name: "Google Pay", scheme: "gpay://upi/pay", androidPackage: "com.google.android.apps.nbu.paisa.user", icon: "/images/upi-gpay.jpg" },
  { name: "Other UPI", scheme: "upi://pay" },
];

import { MIN_RECHARGE_AMOUNT, MAX_RECHARGE_AMOUNT, rechargeAmountSchema } from "@/src/utils/validators";

const QUICK_AMOUNTS=[MIN_RECHARGE_AMOUNT,560,1920,3600,5000,12000];
const endpoint="/api/wallet/add-money-request";
interface Assignment {id:string; requestId:string; paymentUpi:string; paymentQr:string|null; amount:number; expiresAt:string}
export default function RechargePage(){
  const userId=useAuthStore(state=>state.user?.id);
  const isAgent=useAuthStore(state=>state.role==="agent");
  const balance=useAuthStore(state=>state.user?.balance??0);
  const {history,isHistoryLoading,fetchHistory}=useAddMoneyStore();
  const [amount,setAmount]=useState(""),[utr,setUtr]=useState(""),[error,fail]=useState("");
  const [assignment,assign]=useState<Assignment|null>(null),[busy,working]=useState(true);
  const [submitted,confirm]=useState(false),[now,tick]=useState(Date.now);
  const [recordsOpen,setRecordsOpen]=useState(false),[helpOpen,setHelpOpen]=useState(false);
  useEffect(()=>{const controller=new AbortController();
    api.get<Assignment|null>(endpoint+"/current",{signal:controller.signal}).then(r=>assign(r.data))
      .catch(e=>{if(!controller.signal.aborted)fail(getSafeApiErrorMessage(e));})
      .finally(()=>{if(!controller.signal.aborted)working(false);});
    return ()=>controller.abort();
  },[]);
  useEffect(()=>{if(!assignment||submitted)return;const id=setInterval(()=>tick(Date.now()),1000);return()=>clearInterval(id);},[assignment,submitted]);
  useEffect(()=>{if(recordsOpen)void fetchHistory().catch(e=>fail(getSafeApiErrorMessage(e)));},[recordsOpen,fetchHistory]);
  const seconds=assignment?Math.max(0,Math.ceil((Date.parse(assignment.expiresAt)-now)/1000)):0;
  const recharge = rechargeAmountSchema.safeParse(amount);
  async function goNext(){
    if (busy || !recharge.success) return;
    working(true);fail("");
    try{const result=await api.post<Assignment>(endpoint,{amount:recharge.data});assign(result.data);tick(Date.now());}
    catch(e){fail(getSafeApiErrorMessage(e));}finally{working(false);}
  }
  async function cancel() {
    if (!assignment || busy || !window.confirm("Cancel this recharge? If you have already paid, submit your UTR instead.")) return;
    working(true); fail("");
    try {
      await api.post(endpoint + "/" + assignment.id + "/cancel");
      assign(null); setUtr(""); toast.success("Recharge request cancelled");
    } catch (error) { fail(getSafeApiErrorMessage(error)); }
    finally { working(false); }
  }
  async function submit(){
    if(!assignment)return;
    working(true);fail("");
    try{await api.post(endpoint+"/"+assignment.id+"/utr",{utr});confirm(true);}
    catch(e){fail(getSafeApiErrorMessage(e));}finally{working(false);}
  }
  return <AppShell><div className="min-h-full shrink-0 bg-white pb-6 text-slate-900">
          {userId && <RechargeSecurityNotice key={userId} userId={userId} />}
          <header className="grid h-[52px] grid-cols-3 items-center bg-[#078bfa] px-4 text-white shadow-sm">
          <button type="button" onClick={() => setRecordsOpen(true)} className="justify-self-start text-sm font-semibold">Records</button>
          <h1 className="text-center text-lg font-semibold">Recharge</h1>
          <button type="button" onClick={() => setHelpOpen(true)} className="justify-self-end text-sm font-semibold">Help</button>
        </header>


  {error&&<p className="px-5 pt-3 text-sm text-red-600" role="alert">{error}</p>}
  {!assignment ? (          <div className="px-7 pt-5">
            <div className="text-center"><p className="text-base text-slate-400">Balance</p><p className="mt-1 text-2xl font-semibold text-slate-900">{formatCurrency(balance)}</p></div>
            <div className="mt-6">
              <label htmlFor="recharge-amount" className="block text-lg font-bold">Amount</label>
              <div className={clsx("mt-2 flex items-center gap-3 border-b-2 pb-2", error ? "border-red-400" : "border-[#d9d9d9]")}>
                <span className="text-3xl text-slate-900">₹</span>
                <input id="recharge-amount" type="number" inputMode="decimal" min={MIN_RECHARGE_AMOUNT} max={MAX_RECHARGE_AMOUNT} step="0.01" value={amount} placeholder="250 ~ 1,00,000" onChange={(event) => { setAmount(event.target.value); fail(""); }} className="min-w-0 flex-1 bg-transparent text-[clamp(1.8rem,8vw,2.75rem)] font-normal leading-tight text-slate-900 outline-none placeholder:text-[#c9c9c9]" />
              </div>
              
            </div>
            <div className="mt-14 grid grid-cols-3 gap-3">
              {QUICK_AMOUNTS.map((quickAmount) => <button key={quickAmount} type="button" aria-pressed={amount === String(quickAmount)} onClick={() => { setAmount(String(quickAmount)); fail(""); }} className={clsx("h-12 rounded-md text-base font-semibold transition", amount === String(quickAmount) ? "bg-[#cceafb] text-[#0877bd] ring-2 ring-[#078bfa]" : "bg-[#e9f5fa] text-slate-700")}>₹{quickAmount}</button>)}
            </div>
            <button type="button" disabled={busy || !recharge.success} onClick={goNext} className="mt-4 h-14 w-full rounded-xl bg-[#078bfa] text-lg font-bold text-white shadow-[0_3px_9px_rgba(0,112,220,.35)] active:bg-[#0678dc]">{busy?"Loading…":"Proceed"}</button>
            {isAgent && userId && <SecurityDepositForm key={userId} />}
          </div>
) : <section className="mx-4 mt-5 grid min-w-0 grid-cols-1 gap-3 rounded-xl border p-4">
    <h2 className="text-lg font-bold">{submitted?"Payment submitted":seconds?"Pay "+formatCurrency(assignment.amount):"Payment link expired"}</h2>
    <p className="break-all text-xs text-slate-500">Request {assignment.requestId}</p>
    {submitted?<p>Your assigned agent will check the payment. Open Records to see its status.</p>:seconds>0?<>
      {assignment.paymentQr && <img onError={e=>{e.currentTarget.hidden=true;}} src={assignment.paymentQr} width="210" height="210" className="mx-auto" alt="Assigned UPI payment QR"/>}
      <p className="break-all text-sm">UPI ID: {assignment.paymentUpi}</p>
      <button type="button" className="rounded-lg border border-sky-600 p-3 font-semibold text-sky-700" onClick={async () => {
        try {
          await navigator.clipboard.writeText(assignment.paymentUpi);
          toast.success("UPI ID copied. Paste it in your UPI app.");
        } catch {
          toast.error("Could not copy. Please select and copy the UPI ID above.");
        }
      }}>Copy UPI ID</button>
      <p className="text-sm text-slate-600">If your UPI app declines the payment link, copy the UPI ID or scan the QR code, pay the exact amount, and submit the UTR below.</p>
      <fieldset className="min-w-0">
        <legend className="mb-2 font-semibold">Pay with</legend>
        <div className="grid grid-cols-2 gap-2">
          {paymentApps.map(app => {
            const query = new URLSearchParams({
              pa: assignment.paymentUpi, am: String(assignment.amount), cu: "INR",
              tr: assignment.requestId, tn: assignment.requestId,
            }).toString();
            return <a key={app.name} href={app.scheme + "?" + query}
              onClick={event => {
                if (app.androidPackage && /Android/i.test(navigator.userAgent)) {
                  event.preventDefault();
                  window.location.href = "intent://pay?" + query + "#Intent;scheme=upi;package=" + app.androidPackage + ";end";
                }
              }}
              className="flex min-h-12 min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-2 text-sm font-semibold focus-visible:outline-sky-600">
              {app.icon ? <img src={app.icon} width={28} height={28} alt="" className="shrink-0 rounded-md"/> : <Wallet size={28} aria-hidden="true" className="shrink-0 text-sky-600"/>}
              {app.name}
            </a>;
          })}
        </div>
      </fieldset>
      <p>Time remaining {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,"0")}</p>
      <label className="grid min-w-0 gap-1">Payment screenshot (optional, PNG or JPEG up to 4 MB)
        <input className="block w-full min-w-0 max-w-full truncate text-sm" type="file" accept="image/png,image/jpeg" disabled={busy} onChange={async event=>{
          const file=event.target.files?.[0];event.target.value="";if(!file)return;
          if(file.size>4*1024*1024){fail("Choose a screenshot under 4 MB");return;}
          working(true);fail("");
          try{await api.put(endpoint+"/"+assignment.id+"/proof",file,{headers:{"Content-Type":file.type}});toast.success("Payment screenshot attached");}
          catch(e){fail(getSafeApiErrorMessage(e));}finally{working(false);}
        }}/>
      </label>
      <label>12-digit UTR<input className="mt-1 w-full rounded border p-2" inputMode="numeric" value={utr} onChange={e=>setUtr(e.target.value.replace(/\D/g,"").slice(0,12))}/></label>
      <button className="rounded-lg bg-sky-600 p-3 font-bold text-white disabled:opacity-50" disabled={busy||utr.length!==12} onClick={submit}>Submit payment reference</button>
      <button type="button" className="rounded-lg border p-3 font-semibold" disabled={busy} onClick={cancel}>Cancel Request</button>
    </>:null}
    {(submitted||seconds===0)&&<button onClick={()=>{assign(null);confirm(false);setUtr("");fail("");}}>Start another recharge</button>}
  </section>}
  </div>
  <BottomSheet isOpen={recordsOpen} title="Recharge records" onClose={()=>setRecordsOpen(false)}><AddMoneyHistoryList records={history} isLoading={isHistoryLoading}/></BottomSheet>
  <BottomSheet isOpen={helpOpen} title="Recharge help" onClose={()=>setHelpOpen(false)}><p>Enter the amount, pay the assigned UPI account, then submit the UTR before the timer expires.</p></BottomSheet>
  </AppShell>;
}
