"use client";

import { useCallback,useEffect,useState } from "react";
import { api } from "@/src/api/axios";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

interface Settings {
  upiId:string; qrUrl:string|null; qrPublicId:string|null; available:boolean; upiVerified:boolean;
  isActive:boolean; maxPending:number; maxReserved:number; remaining:number; reserved:number; pending:number;
  pendingRequests?:{requestId:string;status:string;amount:number}[]; expiryMinutes:number; history?:{requestId:string;status:string;amount:number}[];
}
export function PaymentSettings({owner}:{owner?:string}){
  const endpoint=owner?"/api/admin/agent-payment-settings/"+encodeURIComponent(owner):"/api/agent/payment-settings";
  const [data,set]=useState<Settings>(),[error,fail]=useState(""),[busy,working]=useState(false);
  const reload=useCallback(async()=>{const response=await api.get<Settings>(endpoint);set(response.data);},[endpoint]);
  useEffect(()=>{void reload().catch(e=>fail(getSafeApiErrorMessage(e)));},[reload]);
  async function change(task:()=>Promise<unknown>){
    working(true);fail("");
    try{await task();await reload();}catch(e){fail(getSafeApiErrorMessage(e));}finally{working(false);}
  }
  return <section className="space-y-3 rounded-xl border bg-white p-4 text-sm text-slate-900">
    <h2 className="font-bold">Payment settings</h2>{error&&<p role="alert">{error}</p>}
    {owner && <button type="button" disabled={busy} onClick={async()=>{working(true);fail("");try{await reload();}catch(e){fail(getSafeApiErrorMessage(e));}finally{working(false);}}}>Refresh payment details</button>}
    {data&&<fieldset disabled={busy} className="grid gap-3 [&_button]:rounded-lg [&_button]:border [&_button]:px-3 [&_button]:py-2 [&_input]:border [&_input]:p-2">
      <p>{data.upiId} · {data.upiVerified?"Verified":"Awaiting verification"}</p>
      {data.qrUrl&&<img src={data.qrUrl} width="160" height="160" alt="Agent payment QR" />}
      <p>{data.pending} pending · ₹{data.reserved} reserved · ₹{data.remaining} available</p>
      {(!data.qrUrl || !data.qrPublicId) ? <p role="status">{owner ? "Verification is locked until the agent uploads a payment QR. After upload, refresh payment details and review the QR." : "Save your UPI ID, then upload its QR code below for admin review."}</p>
        : !data.upiVerified ? <p role="status">{owner ? "Review the UPI ID and QR, check Verified UPI and QR, then save settings." : "Your QR is ready for admin review."}</p>
        : !data.available ? <p role="status">Verified. The agent must enable Available for recharge requests in Payment settings.</p> : null}
      {owner?<form key={JSON.stringify(data)} className="grid gap-2" onSubmit={event=>{
        event.preventDefault();const form=new FormData(event.currentTarget);
        void change(()=>api.patch(endpoint,{upiId:data.upiId,qrPublicId:data.qrPublicId,upiVerified:form.has("verified"),isActive:form.has("active"),
          maxPending:Number(form.get("count")),maxReserved:Number(form.get("capacity")),expiryMinutes:Number(form.get("expiry"))}));
      }}>
        <label><input name="verified" type="checkbox" disabled={!data.qrUrl || !data.qrPublicId} defaultChecked={data.upiVerified}/> Verified UPI and QR</label>
        <label><input name="active" type="checkbox" defaultChecked={data.isActive}/> Agent active</label>
        <label>Pending limit <input required name="count" type="number" min="1" max="1000" defaultValue={data.maxPending}/></label>
        <label>Capacity (₹) <input required name="capacity" type="number" min="0" step="0.01" defaultValue={data.maxReserved}/></label>
        <label>Payment deadline for all agents (minutes) <input required name="expiry" type="number" min="1" max="1440" defaultValue={data.expiryMinutes}/></label>
        <button>Save settings</button>
        <details><summary>Pending recharges</summary>{data.pendingRequests?.map(r=><p key={r.requestId} className="break-all">{r.requestId} · ₹{r.amount} · {r.status}</p>)}</details>
        <details><summary>Recent assignments</summary>{data.history?.map(r=><p key={r.requestId} className="break-all">{r.requestId} · ₹{r.amount} · {r.status}</p>)}</details>
      </form>:<>
        <form onSubmit={event=>{event.preventDefault();const upiId=new FormData(event.currentTarget).get("upi");void change(()=>api.patch(endpoint,{upiId}));}}>
          <label>UPI ID <input key={data.upiId} name="upi" required defaultValue={data.upiId}/></label><button>Save UPI</button>
        </form>
        <label>Upload or replace payment QR (PNG/JPEG, up to 2 MB)
          <input type="file" accept="image/png,image/jpeg" onChange={e=>{
            const file=e.target.files?.[0];e.target.value="";if(!file)return;
            if(file.size>2*1024*1024){fail("Choose an image under 2 MB");return;}
            void change(()=>api.put(endpoint+"/qr",file,{headers:{"Content-Type":file.type}}));
          }}/>
        </label>
        {data.qrUrl&&<button onClick={()=>void change(()=>api.delete(endpoint+"/qr"))}>Delete QR</button>}
        <label><input type="checkbox" checked={data.available} disabled={!data.upiVerified} onChange={e=>void change(()=>api.patch(endpoint,{available:e.target.checked}))}/> Available for recharge requests</label>
      </>}
    </fieldset>}
  </section>;
}
