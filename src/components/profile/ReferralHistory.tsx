"use client";

import { useEffect, useState } from "react";
import { api, getApiErrorMessage } from "@/src/api/axios";

interface ReferralPage {
  total: number;
  totalEarnings: number;
  entries: { publicId: number; name: string; createdAt: string }[];
  next: number | null;
}

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

const joinedDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short",
});

export function ReferralHistory() {
  const [pages, setPages] = useState<(number | null)[]>([null]);
  const [result, setResult] = useState<ReferralPage | null>(null);
  const [error, setError] = useState("");
  const [attempt, retry] = useState(0);
  const before = pages[pages.length - 1];
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    setResult(null);
    api.get<ReferralPage>("/api/auth/referral/history", {
      params: before === null ? {} : { before }, signal: controller.signal,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setResult(data);
    }).catch(err => {
      if (!controller.signal.aborted) setError(getApiErrorMessage(err));
    });
    return () => controller.abort();
  }, [before, attempt]);

  return <section className="space-y-3 border-y border-slate-200 p-3 text-slate-900">
    <dl className="grid grid-cols-2 gap-2 text-center">
      {([["Total invites", result?.total], ["Total earnings", result?.totalEarnings == null ? undefined : currency.format(result.totalEarnings)]] as const).map(([label, count]) =>
        <div key={label} className="rounded-lg bg-sky-50 p-2"><dt className="text-xs text-slate-600">{label}</dt>
          <dd className="text-xl font-bold">{count ?? "—"}</dd></div>)}
    </dl>
    <h2 className="font-semibold">Referral history</h2>
    {error ? <div role="alert">{error} <button className="text-sky-700" onClick={() => retry(n => n + 1)}>Retry</button></div>
      : !result ? <p role="status">Loading referrals…</p>
      : result.entries.length ? <ul className="divide-y">{result.entries.map(entry =>
        <li key={entry.publicId} className="flex items-center justify-between gap-2 py-2 text-sm">
          <span className="min-w-0 truncate">{entry.name}<small className="block text-slate-500">ID {entry.publicId}</small></span>
          <time className="shrink-0 text-xs text-slate-600" dateTime={entry.createdAt}>{joinedDate.format(new Date(entry.createdAt))} IST</time>
        </li>)}</ul> : <p className="text-sm text-slate-600">No referrals found.</p>}
    {(pages.length > 1 || result?.next != null) && <nav aria-label="Referral history pages" className="flex justify-between text-sm text-sky-700">
      <button disabled={pages.length === 1} onClick={() => setPages(p => p.slice(0, -1))}>Previous</button>
      <button disabled={result?.next == null} onClick={() => { if (result?.next != null) setPages(p => [...p, result.next]); }}>Next</button>
    </nav>}
  </section>;
}
