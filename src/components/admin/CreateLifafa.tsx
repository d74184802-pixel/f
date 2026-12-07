"use client";
import { useEffect,useRef,useState } from "react";
import { api,getApiErrorMessage } from "@/src/api/axios";

export function CreateLifafa(){
  const [slots,setSlots]=useState(""),[amount,setAmount]=useState(""),[link,setLink]=useState(""),[error,fail]=useState(""),[busy,setBusy]=useState(false);
  const [now,setNow]=useState(Date.now);
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
  const key=useRef(""),pending=useRef(false);
  const n=Number(slots),paise=Math.round(Number(amount)*100);
  const valid=Number.isInteger(n)&&n>0&&n<=1000000&&/^\d+(\.\d{1,2})?$/.test(amount)&&paise>0&&paise<=1000000000&&paise%n===0;
  const [page,setPage]=useState(1),[version,refresh]=useState(0);
  const [history,setHistory]=useState<{entries:{id:string;paise:number;slots:number;claimed:number;expiresAt:string;cancelledAt:string|null}[];more:boolean}>();
  const [historyError,setHistoryError]=useState("");
  const endpoint="/api/admin/management/lifafa";
  useEffect(()=>{
    const c=new AbortController();
    setHistory(undefined);setHistoryError("");
    api.get(endpoint,{params:{page},signal:c.signal}).then(r=>{if(!c.signal.aborted)setHistory(r.data);})
      .catch(e=>{if(!c.signal.aborted)setHistoryError(getApiErrorMessage(e));});
    return ()=>c.abort();
  },[page,version]);
  async function cancel(id:string){
    if(!window.confirm("Cancel this Lifafa and return its unclaimed balance to the system wallet?"))return;
    setBusy(true);setHistoryError("");
    try{await api.post(endpoint+"/"+id+"/cancel");if(link.endsWith("/"+id)){setLink("");key.current="";}refresh(v=>v+1);}
    catch(e){setHistoryError(getApiErrorMessage(e));}finally{setBusy(false);}
  }
  return <><form className="grid gap-3 rounded-lg border p-3" onSubmit={async e=>{
    e.preventDefault();if(!valid||pending.current)return;
    pending.current=true;setBusy(true);fail("");key.current ||= crypto.randomUUID();
    try{const {data}=await api.post<{id:string}>("/api/admin/management/lifafa",{slots:n,paise,requestId:key.current});
      setLink(location.origin+"/lifafa/"+data.id);setPage(1);refresh(v=>v+1);
    }catch(err){fail(getApiErrorMessage(err));}finally{pending.current=false;setBusy(false);}
  }}>
    <h2>Create Lifafa</h2>
    <label>Total users<input className="block w-full" required type="number" min="1" disabled={busy} value={slots} onChange={e=>{setSlots(e.target.value);key.current="";setLink("");}}/></label>
    <label>Total amount (₹)<input className="block w-full" required inputMode="decimal" disabled={busy} value={amount} onChange={e=>{setAmount(e.target.value);key.current="";setLink("");}}/></label>
    <p>{valid?"₹"+(paise/n/100).toFixed(2)+" per user":"Enter a total that divides equally to the paise."}</p>
    <button disabled={!valid||busy||!!link}>{busy?"Creating…":"Create Lifafa"}</button>
    {link&&<label>Share link<input className="block w-full" readOnly value={link} onFocus={e=>e.target.select()}/></label>}
    {error&&<p role="alert">{error}</p>}
  </form>
    <section className="mt-5 grid gap-3 text-slate-900">
      <h2 className="font-bold">Lifafa history</h2>
      {historyError&&<p role="alert">{historyError} <button onClick={()=>refresh(v=>v+1)}>Retry</button></p>}
      {!history&&!historyError&&<p>Loading history…</p>}
      {history?.entries.length===0&&<p>No Lifafas created yet.</p>}
      {history?.entries.map(item=><article key={item.id} className="grid gap-1 rounded-lg border bg-white p-3">
        <strong>₹{(item.paise/100).toFixed(2)} · {item.claimed}/{item.slots} claimed</strong>
        <p>Per user ₹{(item.paise/item.slots/100).toFixed(2)} · Claimed ₹{(item.paise/item.slots*item.claimed/100).toFixed(2)} · Unclaimed ₹{(item.paise/item.slots*(item.slots-item.claimed)/100).toFixed(2)}</p>
        {!item.cancelledAt&&item.claimed<item.slots&&Date.parse(item.expiresAt)>now&&<p>Time remaining {Math.ceil((Date.parse(item.expiresAt)-now)/1000)}s</p>}
        <time>{new Date(Date.parse(item.expiresAt)-600000).toLocaleString("en-IN")}</time>
        <p>{item.cancelledAt?"Cancelled":item.claimed===item.slots?"Fully claimed":Date.parse(item.expiresAt)<=Date.now()?"Expired":"Open"}</p>
        <a className="text-sky-700 underline" href={"/lifafa/"+item.id}>View Lifafa</a>
        {!item.cancelledAt&&item.claimed<item.slots&&<button className="justify-self-start text-red-700" disabled={busy} onClick={()=>cancel(item.id)}>Cancel Lifafa</button>}
      </article>)}
      {history&&(page>1||history.more)&&<nav className="flex justify-between"><button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>Page {page}<button disabled={!history.more} onClick={()=>setPage(page+1)}>Next</button></nav>}
    </section></>;
}