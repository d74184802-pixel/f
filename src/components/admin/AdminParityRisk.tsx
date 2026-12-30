"use client";

import { useEffect, useState } from "react";
import { api, getApiErrorMessage } from "@/src/api/axios";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { AdminTimedResults } from "./AdminTimedResults";
import { watchParity } from "@/src/services/paritySync";

type Snapshot = {
  id: string;
  locked: boolean;
  paused: boolean;
  unsettled: number;
  history: {id:string; resource:string; userId:string; createdAt:string; reason:string;
    before:boolean | number | null; after:boolean | number | null}[];
  endsAt: string;
  last: { id: string; resultColor: string; resultNumber: number } | null;
  bets: { choice: string; amount: number; count: number }[];
};

const choices = ["GREEN", "VIOLET", "RED", ...Array.from({length:10}, (_, i) => String(i))];

export function AdminParityRisk() {
  const [saving, setSaving] = useState(false);
  const [revision, refresh] = useState(0);
  async function toggle(paused:boolean) {
    const reason = window.prompt(paused ? "Reason for pausing new bets" : "Reason for resuming betting")?.trim();
    if (!reason) return;
    setSaving(true);
    try {
      await api.put("/api/admin/timed-results/parity/pause", {paused,reason});
      refresh(n=>n+1);
    } catch (err) { setError(getApiErrorMessage(err)); }
    finally { setSaving(false); }
  }
  const [live, setLive] = useState<Snapshot>();
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const { data } = await api.get<Snapshot>("/api/admin/timed-results/parity/live", { signal });
        if (!signal.aborted) {
          setLive(data);
          setError("");
        }
      } catch (err) {
        if (!signal.aborted) setError(getApiErrorMessage(err));
      }
    }
    const stop = watchParity(load, 3000, true);
    return () => { controller.abort(); stop(); };
  }, [revision]);

  return <>
    <section className="space-y-3 rounded-xl border bg-white p-4 text-sm text-slate-900">
      <h2 className="font-bold">Live Parity · 3 minutes</h2>
      {error ? <p role="alert">{error}</p> : !live ? <p>Loading round…</p> : <>
        <p>{live.id} · {live.paused ? "Paused" : live.locked ? "Locked" : "Open"} · Ends {new Date(live.endsAt).toLocaleTimeString()}</p>
        <button disabled={saving} onClick={()=>void toggle(!live.paused)} className="rounded-lg bg-sky-600 px-4 py-2 text-white disabled:opacity-50">
          {live.paused ? "Resume betting" : "Pause new bets"}
        </button>
        {live.unsettled > 0 && <p role="alert" className="text-amber-700">Delayed settlements: {live.unsettled}. Check wallet funding and worker logs.</p>}
        <p className="font-semibold">{live.bets.reduce((sum,b) => sum+b.count,0)} bets · {formatCurrency(live.bets.reduce((sum,b) => sum+b.amount,0))}</p>
        <dl className="grid grid-cols-3 gap-2">
          {choices.map(choice => (
            <div key={choice} className="rounded-lg bg-slate-50 p-2">
              <dt className="text-xs text-slate-600">{choice}</dt>
              <dd className="break-words font-bold">{formatCurrency(live.bets.find(b => b.choice === choice)?.amount ?? 0)}</dd>
            </div>
          ))}
        </dl>
        {live.last && <p>Last settled: {live.last.id} · {live.last.resultNumber} {live.last.resultColor}</p>}
      </>}
      <p className="text-xs text-slate-600">Only upcoming rounds can be edited. Results lock when betting opens.</p>
    </section>
    <AdminTimedResults game="PARITY" />
    <section className="space-y-2 rounded-xl border bg-white p-4 text-sm text-slate-900">
      <h2 className="font-bold">Recent admin actions</h2>
      {live?.history.length === 0 && <p>No changes recorded.</p>}
      {live?.history.map(entry => <div key={entry.id} className="break-words border-t py-2">
        <strong>{entry.resource} · {String(entry.before ?? "Automatic")} → {String(entry.after ?? "Automatic")}</strong>
        <p>{entry.reason}</p>
        <small>{new Date(entry.createdAt).toLocaleString()} · Admin {entry.userId}</small>
      </div>)}
    </section>
  </>;
}
