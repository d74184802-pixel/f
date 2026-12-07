"use client";
import { useEffect,useState } from "react";
import { api,getApiErrorMessage } from "@/src/api/axios";

type Payment={id:string;reference:string;utr:string|null;name:string;publicId:number;agent:string|null;agentId:string|null;agentPublicId:number|null;amount:number;balanceAfter:number|null;payment:string|null;status:string;createdAt:string};
const money=(n:number)=>n.toLocaleString("en-IN",{style:"currency",currency:"INR"});
export function PaymentHistory({kind}:{kind:"Recharge"|"Withdrawal"}){
  const [search,setSearch]=useState(""),[status,setStatus]=useState(""),[page,setPage]=useState(1);
  const [data,setData]=useState<{entries:Payment[];more:boolean}>(),[error,fail]=useState("");
  useEffect(()=>{
    const controller=new AbortController();setData(undefined);fail("");
    const timer=setTimeout(()=>{api.get("/api/admin/management/payment-history",{params:{kind,page,status,search},signal:controller.signal})
      .then(r=>{if(!controller.signal.aborted)setData(r.data);}).catch(e=>{if(!controller.signal.aborted)fail(getApiErrorMessage(e));});},180);
    return()=>{clearTimeout(timer);controller.abort();};
  },[kind,page,search,status]);
  const statuses=kind==="Recharge"?["PENDING_PAYMENT","PAYMENT_SUBMITTED","UNDER_VERIFICATION","APPROVED","REJECTED","EXPIRED","CANCELLED"]:["PENDING","APPROVED","REJECTED"];
  return <main className="mx-auto grid max-w-xl gap-3 p-4 text-sm"><a href="?" className="text-sky-700">Back to dashboard</a><h1 className="text-lg font-bold">{kind} history</h1>
    <input className="rounded border p-2" aria-label="Search history" placeholder="Search by name, ID or reference" maxLength={150} value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
    <select className="rounded border p-2" aria-label="Status" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}><option value="">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select>
    {error?<p role="alert">{error}</p>:!data?<p>Loading…</p>:!data.entries.length?<p>No matching transactions.</p>:data.entries.map(r=><article key={r.id} className="grid gap-1 break-words rounded-lg border bg-white p-3 text-slate-900">
      <strong>{money(r.amount)} · {r.status}</strong><p>User {r.name} · {r.publicId}</p><p>Agent {r.agent??"Unassigned"} · {r.agentPublicId??r.agentId??"—"}</p>
      <p>Transaction ID {r.utr??r.id}</p><p>Reference {r.reference}</p><p>Payment details {r.payment||"—"}</p>
      <p>User balance at {kind==="Recharge"?"credit":"debit"} · {r.balanceAfter==null?"Not recorded":money(r.balanceAfter+(kind==="Recharge"?-1:1)*r.amount)+" → "+money(r.balanceAfter)}</p>
      <time dateTime={r.createdAt}>{new Date(r.createdAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST</time>
    </article>)}
    <nav className="flex justify-between"><button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>Page {page}<button disabled={!data?.more} onClick={()=>setPage(page+1)}>Next</button></nav>
  </main>;
}