"use client";
import { useRef,useState } from "react";
import { api,getApiErrorMessage } from "@/src/api/axios";

export function CreateLifafa({onCreated}:{onCreated:()=>void}){
  const [slots,setSlots]=useState(""),[amount,setAmount]=useState(""),[link,setLink]=useState(""),[error,fail]=useState(""),[busy,setBusy]=useState(false);
  const key=useRef(""),pending=useRef(false);
  const n=Number(slots),paise=Math.round(Number(amount)*100);
  const valid=Number.isInteger(n)&&n>0&&n<=1000000&&/^\d+(\.\d{1,2})?$/.test(amount)&&paise>0&&paise<=1000000000&&paise%n===0;
  return <form className="grid gap-3 rounded-lg border p-3" onSubmit={async e=>{
    e.preventDefault();if(!valid||pending.current)return;
    pending.current=true;setBusy(true);fail("");key.current ||= crypto.randomUUID();
    try{const {data}=await api.post<{id:string}>("/api/admin/management/lifafa",{slots:n,paise,requestId:key.current});
      setLink(location.origin+"/lifafa/"+data.id);onCreated();
    }catch(err){fail(getApiErrorMessage(err));}finally{pending.current=false;setBusy(false);}
  }}>
    <h2>Create Lifafa</h2>
    <label>Total users<input className="block w-full" required type="number" min="1" disabled={busy} value={slots} onChange={e=>{setSlots(e.target.value);key.current="";setLink("");}}/></label>
    <label>Total amount (₹)<input className="block w-full" required inputMode="decimal" disabled={busy} value={amount} onChange={e=>{setAmount(e.target.value);key.current="";setLink("");}}/></label>
    <p>{valid?"₹"+(paise/n/100).toFixed(2)+" per user":"Enter a total that divides equally to the paise."}</p>
    <button disabled={!valid||busy||!!link}>{busy?"Creating…":"Create Lifafa"}</button>
    {link&&<label>Share link<input className="block w-full" readOnly value={link} onFocus={e=>e.target.select()}/></label>}
    {error&&<p role="alert">{error}</p>}
  </form>;
}