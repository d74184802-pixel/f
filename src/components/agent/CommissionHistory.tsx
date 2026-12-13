"use client";

import { useEffect, useState } from "react";
import { api, getApiErrorMessage } from "@/src/api/axios";

type Report = { total: number; count: number; entries: {
  id: string; reference: string; at: string; principal: number; earned: number;
}[] };
const money = new Intl.NumberFormat("en-IN", {style: "currency", currency: "INR"});

export function CommissionHistory({kind}: {kind: "Recharge" | "Withdrawal"}) {
  const [page,setPage] = useState(1);
  const [retry,setRetry] = useState(0);
  const [data,setData] = useState<Report>();
  const [error,setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setData(undefined); setError("");
    const prefix = kind === "Recharge" ? "agent" : "withdraw-agent";
    api.get<Report>(`/api/${prefix}/commissions`, {params:{page},signal:controller.signal})
      .then(r => { if (!controller.signal.aborted) setData(r.data); })
      .catch(e => { if (!controller.signal.aborted) setError(getApiErrorMessage(e)); });
    return () => controller.abort();
  }, [kind,page,retry]);

  return <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
    <h2 className="font-bold">{kind} commission</h2>
    {error ? <p role="alert">{error} <button onClick={()=>setRetry(n=>n+1)}>Retry</button></p> :
      !data ? <p role="status">Loading earnings?</p> : <>
        <p>Total earned <strong className="text-emerald-700">{money.format(data.total)}</strong></p>
        {data.count === 0 && <p>No commission earned yet.</p>}
        {data.entries.map(entry => <div key={entry.id} className="border-t py-2 text-sm">
          <div className="flex flex-wrap justify-between gap-1"><span>{kind} {money.format(entry.principal)}</span>
            <strong className="text-emerald-700">Earned {money.format(entry.earned)}</strong></div>
          <div className="break-all text-xs text-slate-600">Request {entry.reference}</div>
          <time className="text-xs text-slate-600" dateTime={entry.at}>{new Date(entry.at).toLocaleString("en-IN")}</time>
        </div>)}
        {data.count > 10 && <div className="flex justify-between"><button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>
          <span>Page {page}</span><button disabled={page*10>=data.count} onClick={()=>setPage(page+1)}>Next</button></div>}
      </>}
  </section>;
}
