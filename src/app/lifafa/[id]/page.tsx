"use client";
import { useCallback,useEffect,useState } from "react";
import Image from "next/image";
import styles from "./gift.module.css";
import { useParams,useRouter } from "next/navigation";
import { api,getApiErrorMessage } from "@/src/api/axios";
import { useAuthStore } from "@/src/store/useAuthStore";

type Envelope={cancelled:boolean;slots:number;claimed:number;share:number;expiresAt:string;now:number;mine:boolean};
export default function ClaimPage(){
  const {id}=useParams<{id:string}>(), router=useRouter();
  const hydrated=useAuthStore(s=>s.hasHydrated),signedIn=useAuthStore(s=>s.isAuthenticated);
  const [data,setData]=useState<Envelope>(),[remaining,tick]=useState(0),[error,fail]=useState(""),[busy,setBusy]=useState(false);
  const url="/api/lifafa/"+encodeURIComponent(id);
  const load=useCallback(async()=>{const {data}=await api.get<Envelope>(url);tick(Math.max(0,Math.ceil((Date.parse(data.expiresAt)-data.now)/1000)));setData(data);},[url]);
  useEffect(()=>{if(!hydrated)return;if(!signedIn){router.replace("/signup?next="+encodeURIComponent("/lifafa/"+id));return;}
    const refresh=()=>{void load().catch(e=>fail(getApiErrorMessage(e)));};refresh();const t=setInterval(refresh,10000);return()=>clearInterval(t);
  },[hydrated,signedIn,id,load,router]);
  useEffect(()=>{if(!data)return;const end=Date.now()+Date.parse(data.expiresAt)-data.now;const t=setInterval(()=>tick(Math.max(0,Math.ceil((end-Date.now())/1000))),500);return()=>clearInterval(t);},[data]);
  return <main className="[color-scheme:light] min-h-dvh bg-amber-50 px-4 py-8 text-slate-900">
    <section className="mx-auto grid max-w-sm gap-3 rounded-3xl border border-amber-200 bg-white p-5 text-center shadow-lg">
      <div key={id} className={styles.stage} aria-hidden="true">
        <div className={styles.box}><div className={styles.lid}/></div>
        <div className={styles.seal}><Image src="/images/fastwin-logo.webp" alt="" width={84} height={32}/></div>
      </div>
      <h1 className="text-2xl font-bold">Fastwin Lifafa</h1>
    {data?<><p className="text-2xl">₹{data.share.toFixed(2)} per user</p><p>{data.claimed} claimed · {data.slots-data.claimed} remaining</p>
    <p>{data.cancelled?"Lifafa cancelled.":data.claimed===data.slots?"Lifafa Fully Claimed.":remaining===0?"Lifafa Link Expired.":"Time remaining "+Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0")}</p>
    {data.mine?<p>Your share was credited to your wallet.</p>:<button className="rounded-lg bg-sky-600 p-3 text-white disabled:opacity-50" disabled={data.cancelled||busy||!remaining||data.claimed===data.slots} onClick={async()=>{
      setBusy(true);fail("");try{await api.post(url+"/claim");await load();}catch(e){fail(getApiErrorMessage(e));await load().catch(()=>{});}finally{setBusy(false);}
    }}>Claim Lifafa</button>}</>:!error&&<p>Loading…</p>}{error&&<p role="alert">{error}</p>}
  </section></main>;
}