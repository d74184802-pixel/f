"use client";
import { useCallback,useEffect,useRef,useState } from "react";
import { useParams,useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./gift.module.css";
import { api,getApiErrorMessage } from "@/src/api/axios";
import { useAuthStore } from "@/src/store/useAuthStore";

type Status="open"|"claimed"|"expired"|"cancelled"|"full";
export default function ClaimPage(){
  const {id}=useParams<{id:string}>();
  return <Gift key={id} id={id}/>;
}
function Gift({id}:{id:string}){
  const router=useRouter(),url="/api/lifafa/"+encodeURIComponent(id);
  const hydrated=useAuthStore(s=>s.hasHydrated),signedIn=useAuthStore(s=>s.isAuthenticated);
  const [status,setStatus]=useState<Status>(),[amount,setAmount]=useState<number>(),[complete,finish]=useState(false);
  const [busy,setBusy]=useState(false),[error,fail]=useState("");
  const stage=useRef<HTMLButtonElement>(null);
  const refresh=useCallback(async(signal?:AbortSignal)=>{
    const {data}=await api.get<{status:Status}>(url,{signal});
    if(!signal?.aborted){setStatus(data.status);fail("");}
  },[url]);
  useEffect(()=>{
    if(!hydrated)return;
    if(!signedIn){router.replace("/signup?next="+encodeURIComponent("/lifafa/"+id));return;}
    if(amount!==undefined)return;
    const c=new AbortController();
    const update=()=>void refresh(c.signal).catch(e=>{if(!c.signal.aborted)fail(getApiErrorMessage(e));});
    update();const timer=setInterval(update,10000);
    return()=>{c.abort();clearInterval(timer);};
  },[hydrated,signedIn,id,amount,refresh,router]);
  useEffect(()=>{
    if(amount===undefined)return;
    let active=true;
    const animations=stage.current?.getAnimations({subtree:true})??[];
    void Promise.allSettled(animations.map(a=>a.finished)).then(()=>{if(active)finish(true);});
    return()=>{active=false;};
  },[amount]);
  async function open(){
    setBusy(true);fail("");
    try{const {data}=await api.post<{amount:number}>(url+"/claim");setAmount(data.amount);}
    catch(e){await refresh().catch(()=>{});fail(getApiErrorMessage(e));}
    finally{setBusy(false);}
  }
  const closed=status!=="open"&&status!=="claimed";
  return <main className="[color-scheme:light] min-h-dvh bg-amber-50 px-4 py-8 text-slate-900">
    <section className="mx-auto grid max-w-sm gap-3 rounded-3xl border border-amber-200 bg-white p-5 text-center shadow-lg">
      <h1 className="text-2xl font-bold">Fastwin Lifafa</h1>
      <button ref={stage} type="button" aria-label="Open Fastwin Lifafa" disabled={closed||busy||amount!==undefined} onClick={open}
        className={styles.stage} data-open={amount!==undefined}>
        <span className={styles.box}><span className={styles.lid}/></span>
        <span className={styles.seal}>{amount!==undefined?"₹"+amount.toFixed(2):""}</span>
      </button>
      <p role="status">{complete?"Credited to your wallet.":amount!==undefined||busy?"Opening…":status==="expired"?"Lifafa Link Expired.":status==="full"?"Lifafa Fully Claimed.":status==="cancelled"?"Lifafa cancelled.":status?"Tap the box to reveal your Lifafa.":"Loading…"}</p>
      {error&&<p role="alert">{error}</p>}
      {complete&&<Link className="rounded-lg bg-sky-600 p-3 font-semibold text-white" href="/home">Home</Link>}
    </section>
  </main>;
}
