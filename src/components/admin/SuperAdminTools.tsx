"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { api, getApiErrorMessage } from "@/src/api/axios";

const base = "/api/admin/management";
type Account = {id:string;name:string;publicId:number;role:string};
type Row = Record<string,string | number | null>;
const cash = new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"});
const labels: Record<string,string> = {id:"Entry ID",reference:"Transaction reference",publicId:"Public ID",previous:"Previous balance",updated:"Updated balance",at:"Date and time",createdAt:"Date and time",userId:"Actor",resource:"Resource"};
function display(key:string,value:string|number) {
  if (["previous","updated","amount","stake","payout"].includes(key)) return cash.format(Number(value));
  if (key === "at" || key === "createdAt") return new Date(value).toLocaleString("en-IN");
  return String(value);
}

export function SuperAdminTools({account}:{account?:Account}) {
  const [enabled,enable] = useState(false);
  const [view,select] = useState("ledger");
  const [page,paginate] = useState(1);
  const [rows,show] = useState<Row[]>([]);
  const [error,fail] = useState("");
  const [version,reload] = useState(0);
  const [amount,setAmount] = useState("");
  const [remarks,setRemarks] = useState("");
  const [busy,setBusy] = useState(false);
  const reference = useRef<{key:string;id:string} | null>(null);
  useEffect(()=>{
    const c = new AbortController();
    api.get(base+"/permissions",{signal:c.signal}).then(r=>enable(r.data.superAdmin === true)).catch(()=>{});
    return ()=>c.abort();
  },[]);
  useEffect(()=>{
    if (!enabled) return;
    const c = new AbortController();
    show([]); fail("");
    api.get<Row[]>(base+"/super/history",{signal:c.signal,params:{view,page,owner:account?.id}})
      .then(r=>{if (!c.signal.aborted) show(r.data);})
      .catch(e=>{if (!c.signal.aborted) fail(getApiErrorMessage(e));});
    return ()=>c.abort();
  },[enabled,view,page,account?.id,version]);
  if (!enabled) return null;
  async function fund(e:React.FormEvent) {
    e.preventDefault();
    if (!account || busy) return;
    const value = Number(amount);
    if (!confirm(`Credit ${cash.format(value)} from System Wallet to ${account.name} (#${account.publicId})?`)) return;
    const key = JSON.stringify([account.id,value,remarks.trim()]);
    if (reference.current?.key !== key) reference.current={key,id:crypto.randomUUID()};
    setBusy(true);
    try {
      await api.post(base+"/super/credits",{account:account.id,amount:value,remarks:remarks.trim(),requestId:reference.current.id});
      reference.current=null; setAmount(""); setRemarks(""); paginate(1);select("ledger");reload(v=>v+1);toast.success("Balance credited");
    } catch(e){toast.error(getApiErrorMessage(e));}
    finally{setBusy(false);}
  }
  return <section className="space-y-3 rounded border p-3"><h2>Super Admin</h2>
    {account && account.role !== "ADMIN" && <form onSubmit={fund} className="grid gap-2">
      <label>Credit amount (?)<input required type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
      <label>Remarks<input required maxLength={250} value={remarks} onChange={e=>setRemarks(e.target.value)}/></label>
      <button type="submit" disabled={busy || !remarks.trim()}>Credit from System Wallet</button>
    </form>}
    <select aria-label="Super Admin history" value={view} onChange={e=>{select(e.target.value);paginate(1);}}>
      <option value="ledger">Financial ledger</option><option value="games">Game history</option><option value="activity">Activity log</option>
    </select>
    {error && <p role="alert">{error}</p>}
    {rows.map(row=><details key={String(row.id)} className="break-words border-b py-2">
      <summary>{row.name || row.game || row.action || row.wallet} ? {row.source || row.status || row.resource} {row.amount != null && cash.format(Number(row.amount))}</summary>
      <dl>{Object.entries(row).filter(([,v])=>v!=null).map(([k,v])=><div key={k}><dt className="inline font-semibold">{labels[k] || k} </dt><dd className="inline">{display(k,v!)}</dd></div>)}</dl>
    </details>)}
    <div className="flex justify-between"><button disabled={page===1} onClick={()=>paginate(page-1)}>Previous</button>
      <span>Page {page}</span><button disabled={rows.length<30} onClick={()=>paginate(page+1)}>Next</button></div>
  </section>;
}
