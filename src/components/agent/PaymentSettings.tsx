"use client";

import { useCallback,useEffect,useState } from "react";
import { api } from "@/src/api/axios";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

interface Settings {
  reportedSecurityDeposit?: string | null;
  upiId:string; qrUrl:string|null; qrPublicId:string|null; available:boolean;
  isActive:boolean; remaining:number; reserved:number; pending:number;
  pendingRequests?:{requestId:string;status:string;amount:number;screenshotUrl?:string|null}[]; expiryMinutes:number; history?:{requestId:string;status:string;amount:number;screenshotUrl?:string|null}[];
}
export function PaymentSettings({owner}:{owner?:string}){
  const endpoint=owner?"/api/admin/agent-payment-settings/"+encodeURIComponent(owner):"/api/agent/payment-settings";
  const [data,set]=useState<Settings>(),[error,fail]=useState(""),[busy,working]=useState(false);
  const [notice,setNotice]=useState("");
  const [upiDraft,setUpiDraft]=useState("");
  const reload=useCallback(async()=>{const response=await api.get<Settings>(endpoint);set(response.data);setUpiDraft(response.data.upiId);},[endpoint]);
  useEffect(()=>{void reload().catch(e=>fail(getSafeApiErrorMessage(e)));},[reload]);
  async function change(task:()=>Promise<unknown>, message="Payment settings saved"){
    working(true);fail("");setNotice("");
    try{await task();await reload();setNotice(message);}catch(e){
      fail(getSafeApiErrorMessage(e));
    }finally{working(false);}
  }
  return <section className="min-w-0 space-y-3 rounded-xl border bg-white p-4 text-sm text-slate-900">
    <h2 className="font-bold">Payment settings</h2>{notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}
    {owner && <button type="button" disabled={busy} onClick={async()=>{working(true);fail("");try{await reload();}catch(e){fail(getSafeApiErrorMessage(e));}finally{working(false);}}}>Refresh payment details</button>}
    {data&&<fieldset disabled={busy} className="grid min-w-0 grid-cols-1 gap-3 [&_button]:rounded-lg [&_button]:border [&_button]:px-3 [&_button]:py-2 [&_input]:border [&_input]:p-2">
      <p className="break-all">UPI ID: {data.upiId}</p>
      {owner && <p>Security deposit (self-reported): {data.reportedSecurityDeposit ? `₹${data.reportedSecurityDeposit}` : "Not reported"}</p>}
      {data.qrUrl&&<img src={data.qrUrl} width="160" height="160" alt="Agent payment QR" />}
      <p>{data.pending} pending · ₹{data.reserved} reserved · ₹{data.remaining} available</p>
      {owner?<form key={JSON.stringify(data)} className="grid gap-2" onSubmit={event=>{
        event.preventDefault();const form=new FormData(event.currentTarget);
        void change(()=>api.patch(endpoint,{isActive:form.has("active"),
          expiryMinutes:Number(form.get("expiry"))}));
      }}>
        <label><input name="active" type="checkbox" defaultChecked={data.isActive}/> Agent active</label>
        <label>Payment deadline for all agents (minutes) <input required name="expiry" type="number" min="1" max="1440" defaultValue={data.expiryMinutes}/></label>
        <button>Save settings</button>
        <details><summary>Pending recharges</summary>{data.pendingRequests?.map(r=><p key={r.requestId} className="break-all">{r.requestId} · ₹{r.amount} · {r.status} {r.screenshotUrl&&<a className="underline" href={r.screenshotUrl} target="_blank" rel="noreferrer">View proof</a>}</p>)}</details>
        <details><summary>Recent assignments</summary>{data.history?.map(r=><p key={r.requestId} className="break-all">{r.requestId} · ₹{r.amount} · {r.status} {r.screenshotUrl&&<a className="underline" href={r.screenshotUrl} target="_blank" rel="noreferrer">View proof</a>}</p>)}</details>
      </form>:<>
        <form className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end" onSubmit={event=>{event.preventDefault();const upiId=new FormData(event.currentTarget).get("upi");void change(()=>api.patch(endpoint,{upiId}));}}>
          <label className="grid min-w-0 gap-1">UPI ID <input className="w-full min-w-0 rounded-lg text-base" name="upi" required value={upiDraft} onChange={e=>setUpiDraft(e.target.value)}/></label><button>Save UPI</button>
        </form>
        {upiDraft.trim().toLowerCase()!==data.upiId.trim().toLowerCase() && <p>Save the edited UPI ID before uploading its QR.</p>}
        <label className="grid min-w-0 gap-1">Optional payment QR (PNG/JPEG, up to 2 MB)
          <input className="block w-full min-w-0 max-w-full truncate rounded-lg" disabled={upiDraft.trim().toLowerCase()!==data.upiId.trim().toLowerCase()} type="file" accept="image/png,image/jpeg" onChange={e=>{
            const file=e.target.files?.[0];e.target.value="";if(!file)return;
            if(file.size>2*1024*1024){fail("Choose an image under 2 MB");return;}
            void change(()=>api.put(endpoint+"/qr",file,{headers:{"Content-Type":file.type || (file.name.toLowerCase().endsWith(".png")?"image/png":"image/jpeg")}}),"QR uploaded");
          }}/>
        </label>
        {data.qrUrl&&<button onClick={()=>void change(()=>api.delete(endpoint+"/qr"),"QR deleted")}>Delete QR</button>}
        <label><input type="checkbox" checked={data.available} onChange={e=>void change(()=>api.patch(endpoint,{available:e.target.checked}))}/> Available for recharge requests</label>
      </>}
    </fieldset>}
  </section>;
}
