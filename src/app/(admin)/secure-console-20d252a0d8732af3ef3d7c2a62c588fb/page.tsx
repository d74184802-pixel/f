"use client";

import { SuperAdminTools } from "@/src/components/admin/SuperAdminTools";
import Link from "next/link";
import { PaymentHistory } from "@/src/components/admin/PaymentHistory";
import { PaymentSettings } from "@/src/components/agent/PaymentSettings";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, getApiErrorMessage } from "@/src/api/axios";
import { useRequireAdmin, useSessionSync } from "@/src/hooks/useAuth";
import { AdminTimedResults } from "@/src/components/admin/AdminTimedResults";
import { AdminRewardSettings } from "@/src/components/admin/AdminRewardSettings";
import { AdminAviatorCrashPanel } from "@/src/components/admin/AdminAviatorCrashPanel";

const base = "/api/admin/management";
const money = (n: number) => n.toLocaleString("en-IN",{style:"currency",currency:"INR"});
type Wallet = {id:string;balance:number};
type Overview = {balance:number;wallets:Wallet[];withdrawalsByDay:{day:string;amount:number}[];users:number;agents:number;recharge:number;withdrawal:number;commission:number;days:{day:string;amount:number}[]};
type Account = {role:string;id:string;publicId:number;name:string;phone:string;accountStatus:string;balance:number};
type Game = {game:string;balance:number;count:number;amount:number;shared?:boolean;breakdown?:{label:string;amount:number}[]};
type Entry = {id:string;at:string;kind:string;amount:number|null;status:string};
function useReport<T>(path:string,version=0) {
  const [result,set]=useState<{key:string;data:T}>();
  const [error,fail]=useState("");
  const key=path+"#"+version;
  useEffect(()=>{
    const c=new AbortController();
    fail("");
    api.get<T>(base+path,{signal:c.signal}).then(r=>{if(!c.signal.aborted)set({key,data:r.data});}).catch(e=>{if(!c.signal.aborted)fail(getApiErrorMessage(e));});
    return ()=>c.abort();
  },[path,key]);
  return {data:result?.key===key?result.data:undefined,error};
}
function Notice({error}:{error:string}) {return <p role="status">{error||"Loading…"}</p>;}
function Tile({label,value}:{label:string;value:string|number}) {
  return <div className="grid min-h-20 content-center gap-1 rounded-md border border-slate-200 bg-white p-2 text-center shadow-sm"><strong className="break-words text-violet-700">{value}</strong><small>{label}</small></div>;
}
function Pager({page,set,more}:{page:number;set:(n:number)=>void;more:boolean}) {
  return <div className="flex items-center justify-between py-2"><button disabled={page===1} onClick={()=>set(page-1)}>Previous</button><span>Page {page}</span><button disabled={!more} onClick={()=>set(page+1)}>Next</button></div>;
}
function Diary({owner="",kind=""}:{owner?:string;kind?:string}) {
  const [page,set]=useState(1);
  const {data,error}=useReport<Entry[]>("/diary?"+new URLSearchParams({page:String(page),...(owner?{owner}:{}),...(kind?{kind}:{})}));
  if(!data)return <Notice error={error}/>;
  return <><ul>{data.map(e=><li key={e.kind+e.id} className="flex items-center justify-between border-b py-2"><span>{e.kind}<small className="block text-slate-500">{new Date(e.at).toLocaleString("en-IN")}</small></span><span className="text-right">{e.amount!==null&&money(e.amount)}<small className="block">{e.status}</small></span></li>)}</ul>{!data.length&&"No entries"}<Pager page={page} set={set} more={data.length===30}/></>;
}
function GameBalanceEditor({game,reload}:{game:Game;reload:()=>void}){
  const [value,setValue]=useState("");
  const [busy,setBusy]=useState(false);
  async function save(){
    const balance=Number(value);
    if(!value.trim()||!Number.isFinite(balance)||balance<0||busy)return;
    if(!confirm("Change "+game.game+" balance from "+money(game.balance)+" to "+money(balance)+"?"))return;
    setBusy(true);
    try{
      await api.put(base+"/games/"+game.game+"/balance",{expected:game.balance,balance});
      toast.success("Game balance updated");
    }catch(error){toast.error(getApiErrorMessage(error));}
    finally{setBusy(false);reload();}
  }
  return <form className="space-y-2 rounded border p-3" onSubmit={e=>{e.preventDefault();void save();}}>
    <label className="block">New game balance (₹)<input className="block w-full" required type="number" min="0" max="1000000000" step="0.01" value={value} onChange={e=>setValue(e.target.value)}/></label>
    <button disabled={busy||!value.trim()} type="submit">Save game balance</button>
  </form>;
}
function Games(){
  const [version,refresh]=useState(0);
  const {data,error}=useReport<Game[]>("/games",version);
  const [selected,set]=useState("");
  if(!data)return <Notice error={error}/>;
  const g=data.find(row=>row.game===selected);
  if(!g)return <div className="grid grid-cols-2 gap-2">{data.map(row=><button key={row.game} onClick={()=>set(row.game)}><Tile label={row.game.replaceAll("_"," ")} value={money(row.balance)}/></button>)}</div>;
  return <><button onClick={()=>set("")}>‹ All games</button><h2>{g.game}</h2>
  {g.game==="FAST_PARITY"&&<Link href="/console-entry/results">Manage upcoming results →</Link>}
  <div className="grid grid-cols-3 gap-2"><Tile label={g.shared?"Shared color wallet":"Game balance"} value={money(g.balance)}/><Tile label="Bets" value={g.count}/><Tile label="Total staked" value={money(g.amount)}/></div>
  <GameBalanceEditor key={`balance-${g.game}`} game={g} reload={()=>refresh(v=>v+1)}/>
  {g.breakdown&&<div className="grid grid-cols-3 gap-2">{["GREEN","VIOLET","RED",...Array.from({length:10},(_,i)=>String(i))].map(k=><Tile key={k} label={k} value={money(g.breakdown?.filter(b=>b.label.toUpperCase()===k).reduce((sum,b)=>sum+b.amount,0)??0)}/>)}</div>}

  {(g.game==="PARITY"||g.game==="SAPRE")&&<AdminTimedResults game={g.game}/>}
  {g.game==="AVIATOR"&&<AdminAviatorCrashPanel/>}
  <Diary key={`diary-${g.game}`} kind={g.game}/></>;
}
function Accounts({type,refresh}:{type:string;refresh:()=>void}){
  const [search,query]=useState(""),[status,filter]=useState(""),[page,set]=useState(1),[selected,open]=useState<Account>(),[version,reload]=useState(0);
  const {data,error}=useReport<Account[]>("/accounts?"+new URLSearchParams({type,search,page:String(page),...(status?{status}:{})}),version);
  if(selected)return <Profile account={selected} back={()=>{open(undefined);reload(v=>v+1);refresh();}}/>;
  return <><input aria-label="Search accounts" placeholder="Search name or phone" value={search} onChange={e=>{query(e.target.value);set(1);}}/><select aria-label="Account status" value={status} onChange={e=>{filter(e.target.value);set(1);}}>{["","ACTIVE","FROZEN","BLOCKED"].map(s=><option key={s} value={s}>{s||"All statuses"}</option>)}</select>
  {data?<>{data.map(a=><button className="flex w-full justify-between border-b py-3 text-left" key={a.id} onClick={()=>open(a)}><span>{a.name} · {a.publicId}<small className="block">{a.phone} · {a.accountStatus}</small></span>{money(a.balance)}</button>)}<Pager page={page} set={set} more={data.length===30}/></>:<Notice error={error}/>}</>;
}
function Profile({account:a,back}:{account:Account;back:()=>void}){
  const {data,error}=useReport<{commissions:number;referred:number;recharges:number;agentBalance?:number;withdrawalAssignment?:boolean}>("/accounts/"+a.id);
  const [assignment, setAssignment] = useState<boolean>();
  const [savingAssignment, setSavingAssignment] = useState(false);
  const enabled = assignment ?? data?.withdrawalAssignment;
  async function toggleAssignment() {
    if (savingAssignment || enabled === undefined) return;
    setSavingAssignment(true);
    try {
      const response = await api.put<{enabled:boolean}>(base+"/accounts/"+a.id+"/withdrawal-assignment",{enabled:!enabled});
      setAssignment(response.data.enabled);
      toast.success("Withdrawal assignment updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setSavingAssignment(false);
    }
  }
  const [kind,set]=useState("");
  async function change(status:string){
    if(!confirm(status+" · "+a.name+" ("+a.publicId+")?"))return;
    try{await api.put(base+"/accounts/"+a.id,{status});toast.success("Account updated");back();}catch(e){toast.error(getApiErrorMessage(e));}
  }
  return <><button onClick={back}>‹ Accounts</button><h2>{a.name} · {a.publicId}</h2><p>{a.phone} · {a.accountStatus}</p><Tile label="Balance" value={money(a.balance)}/>
    <SuperAdminTools key={a.id} account={a}/>
    {a.role === "WITHDRAW_AGENT" && enabled !== undefined && (
      <section className="flex items-center justify-between gap-3 rounded-xl border bg-white p-3">
        <div><strong>New withdrawal requests</strong>
          <p className="text-xs text-slate-600">Existing requests stay assigned. Only active accounts receive new requests.</p>
        </div>
        <button type="button" role="switch" aria-label="New withdrawal requests" aria-checked={enabled}
          disabled={savingAssignment} onClick={toggleAssignment}
          className={"min-h-11 min-w-16 rounded-full font-bold text-white disabled:opacity-50 "+(enabled?"bg-emerald-700":"bg-slate-600")}>
          {enabled ? "ON" : "OFF"}
        </button>
      </section>
    )}
    {a.role.toLowerCase()==="agent" && <PaymentSettings key={a.id} owner={a.id}/>}
    {data?<div className="grid grid-cols-3 gap-2"><Tile label="Referred users" value={data.referred}/><Tile label="Referral earnings" value={money(data.commissions)}/><Tile label="Referred user recharges" value={money(data.recharges)}/>{data.agentBalance!=null&&<Tile label="Agent wallet" value={money(data.agentBalance)}/>}</div>:<Notice error={error}/>}

    {a.role!=="ADMIN" && <div className="flex justify-around">{[["ACTIVE","Unblock"],["FROZEN","Freeze"],["BLOCKED","Block"]].map(([s,label])=><button key={s} disabled={a.accountStatus===s} onClick={()=>void change(s)}>{label}</button>)}</div>}
    <select aria-label="History type" value={kind} onChange={e=>set(e.target.value)}>{["","Recharge","Withdrawal","Transfer","Commission"].map(k=><option key={k} value={k}>{k||"All activity"}</option>)}</select><Diary key={kind} owner={a.id} kind={kind}/></>;
}
function WalletHistory(){
  const [page,set]=useState(1);
  const {data,error}=useReport<{id:number;walletId:string;kind:string;amount:number;balanceAfter:number;createdAt:string}[]>("/wallet-history?page="+page);
  if(!data)return <Notice error={error}/>;
  return <><ul>{data.map(row=><li className="border-b py-2" key={row.id}><strong>{row.walletId.replace("house-wallet-","")}</strong> · {row.kind}<span className="float-right">{money(row.amount)}</span><small className="block">{new Date(row.createdAt).toLocaleString("en-IN")} · Balance {money(row.balanceAfter)}</small></li>)}</ul><Pager page={page} set={set} more={data.length===30}/></>;
}
function Funds(){
  return <><AdminRewardSettings/><SuperAdminTools/><h2>System Wallet</h2><h2>Generated balance history</h2><Diary kind="Generate"/><details><summary>Wallet journal</summary><WalletHistory/></details></>;
}
type CommissionTotals = { recharge: number; withdrawal: number; total: number };
type CommissionReport = CommissionTotals & {
  count: number;
  more: boolean;
  entries: (CommissionTotals & { id: string; publicId: number | null; name: string })[];
};

function AgentCommissions() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [version, reload] = useState(0);
  const params = new URLSearchParams({ search, page: String(page) });
  const { data, error } = useReport<CommissionReport>("/agent-commissions?" + params, version);
  return <>
    <div className="flex items-center justify-between gap-2">
      <h2 className="font-bold">Agent commissions · All time</h2>
      <button className="p-2 text-sky-700" onClick={() => reload(v => v + 1)}>Refresh</button>
    </div>
    <input type="search" maxLength={100} aria-label="Find agent by name or ID"
      placeholder="Search by agent name or ID" className="w-full rounded-lg border bg-white p-3"
      value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
    {!data ? <Notice error={error} /> : <>
      <p className="text-sm text-slate-600">{data.count} {data.count === 1 ? "agent" : "agents"} · Totals across all matching pages</p>
      <div className="grid grid-cols-3 gap-2 text-sm">
        <Tile label="Recharge" value={money(data.recharge)} />
        <Tile label="Withdrawal" value={money(data.withdrawal)} />
        <Tile label="Total earned" value={money(data.total)} />
      </div>
      {!data.count && <p>No matching agents.</p>}
      {data.entries.map(row => (
        <article key={row.id} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 break-words">
              <strong>{row.name}</strong>
              <p className="break-all text-xs text-slate-500">ID: {row.publicId ?? row.id}</p>
            </div>
            <strong className="text-violet-700">Total {money(row.total)}</strong>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-2 border-t pt-2 text-sm">
            <div><dt className="text-slate-500">Recharge</dt><dd>{money(row.recharge)}</dd></div>
            <div><dt className="text-slate-500">Withdrawal</dt><dd>{money(row.withdrawal)}</dd></div>
          </dl>
        </article>
      ))}
      {(page > 1 || data.more) && <Pager page={page} set={setPage} more={data.more} />}
    </>}
  </>;
}

const categories=["All Users","Agents","Users","Withdrawal Agents","Admin","Agent Commissions"];
function Directory({refresh}:{refresh:()=>void}){
  const [category,set]=useState("All Users");
  return <><nav aria-label="Account categories" className="flex flex-wrap gap-2">{categories.map(c=>
    <button key={c} aria-pressed={category===c} className={category===c?"rounded bg-sky-100 p-2":"p-2"} onClick={()=>set(c)}>{c}</button>
  )}</nav>{category === "Agent Commissions" ? <AgentCommissions /> :
    <Accounts key={category} type={category} refresh={refresh}/>}</>;
}
export default function AdminDashboardPage(){
  useRequireAdmin();useSessionSync();
  const [tab,open]=useState("Home"),[version,refresh]=useState(0);
  useEffect(()=>{if(location.hash==="#accounts")open("Accounts");},[]);
  const {data:d,error}=useReport<Overview>("/overview",version);
  const [history,setHistory]=useState<"Recharge"|"Withdrawal"|null>(null);
  useEffect(()=>{const kind=new URLSearchParams(location.search).get("history");if(kind==="Recharge"||kind==="Withdrawal")setHistory(kind);},[]);
  if(history)return <PaymentHistory kind={history}/>;
  const dayKey=(offset:number)=>new Date(Date.now()+19800000-offset*86400000).toISOString().slice(0,10);
  const daily=(rows:{day:string;amount:number}[],offset:number)=>money(rows.find(r=>r.day===dayKey(offset))?.amount??0);
  return <main className="mx-auto min-h-dvh max-w-xl bg-white pb-8 text-sm text-slate-800 [&_h2]:font-bold [&_input]:rounded [&_input]:border [&_input]:p-2 [&_select]:rounded [&_select]:border [&_select]:p-2 [&_button]:text-sky-700 [&_button:disabled]:opacity-50">
    <header className="flex justify-between bg-sky-500 p-3 font-bold text-white"><span>Admin dashboard</span><Link href="/home">Back to app</Link></header>
    <div className="py-5 text-center"><small>Total system wallet balance</small><div className="text-3xl font-bold">{d?money(d.balance):"—"}</div></div>
    <div className="flex justify-center gap-2 pb-3">{["Wallet","Diary"].map(t=><button key={t} onClick={()=>open(t)} className="rounded-md border border-sky-200 px-4 py-2 shadow-sm">{t==="Wallet"?"Manage funds":t}</button>)}</div>
    <nav className="sticky top-0 z-10 flex flex-wrap justify-center gap-1 border-y bg-white p-2">{["Home","Games","Wallet","Accounts","Diary"].map(t=><button className={"rounded px-2 py-2 "+(t===tab?"bg-sky-100 font-bold":"")} key={t} onClick={()=>open(t)}>{t}</button>)}<Link className="p-2 text-sky-700" href="/console-entry/risk">Risk</Link><Link className="p-2 text-sky-700" href="/console-entry/results">Queue</Link></nav>
    <section className="space-y-3 p-3">{!d?<Notice error={error}/>:tab==="Home"?<><div className="grid grid-cols-3 gap-2"><Tile label="Users" value={d.users}/><Tile label="Agents" value={d.agents}/><Tile label="Commission" value={money(d.commission)}/><a href="?history=Recharge"><Tile label="Total Recharge" value={money(d.recharge)}/></a><Tile label="Recharge · today" value={daily(d.days,0)}/><Tile label="Recharge · yesterday" value={daily(d.days,1)}/><a href="?history=Withdrawal"><Tile label="Total Withdrawal" value={money(d.withdrawal)}/></a><Tile label="Withdrawals · today" value={daily(d.withdrawalsByDay,0)}/><Tile label="Withdrawals · yesterday" value={daily(d.withdrawalsByDay,1)}/></div><details><summary>Day-wise recharge history</summary>{d.days.map(r=><p className="flex justify-between border-b py-2" key={r.day}>{r.day}<b>{money(r.amount)}</b></p>)}</details><AdminAviatorCrashPanel/><h2>Recent transactions and activity</h2><Diary/></>:tab==="Games"?<Games/>:tab==="Wallet"?<Funds/>:tab==="Accounts"?<Directory refresh={()=>refresh(v=>v+1)}/>:<Diary/>}</section>
  </main>;
}
