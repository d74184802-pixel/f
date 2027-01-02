"use client";

import { useEffect, useState } from "react";
import { api, getApiErrorMessage } from "@/src/api/axios";
import { GitFork, Users } from "lucide-react";
import type { ReferralStatus } from "@/src/types/referral.types";

interface ReferralPage {
  total: number;
  totalEarnings: number;
  depositRewards?: number;
  membersByLevel?: Record<"level1" | "level2" | "level3", number>;
  entries: { publicId: number; name: string; createdAt: string }[];
  next: number | null;
}

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

const joinedDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short",
});

const branches = [
  { key: "level1", label: "Your direct invites", tone: "bg-sky-600" },
  { key: "level2", label: "Invited by Level 1", tone: "bg-teal-600" },
  { key: "level3", label: "Invited by Level 2", tone: "bg-violet-600" },
] as const;

function CommissionTree({ status, members }: {
  status: ReferralStatus;
  members: ReferralPage["membersByLevel"];
}) {
  const { commissionPlan, earnings } = status;
  return <section aria-label="Referral commission tree" className="rounded-2xl border border-sky-100 bg-white shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-2xl bg-[#075cb3] px-4 py-3 text-white">
      <h2 className="flex items-center gap-2 text-sm font-semibold"><GitFork size={18} />Your commissions</h2>
      <strong className="break-all text-xl tabular-nums">{currency.format(earnings.totalEarned)}</strong>
    </div>
    <div className="p-3">
      <div className="flex items-center gap-2 text-sm font-bold">
        <span className="grid size-8 place-items-center rounded-full bg-sky-100 text-sky-800"><Users size={17} /></span>You
      </div>
      <ol className="ml-4">
        {branches.map(({ key, label, tone }, index) => {
          const level = index + 1;
          const plan = commissionPlan.levels.find(item => item.level === level);
          const rate = plan && plan.feeSharePercent * commissionPlan.platformFeePercent / 100;
          const count = members?.[key] ?? (level === 1 ? status.referredUserCount : undefined);
          const credits = earnings.countsByLevel[key];
          return <li key={key} className="relative pl-5 pt-2">
            <span aria-hidden className="absolute left-0 top-0 h-full w-px bg-sky-200" style={level === 3 ? {height: "1.9rem"} : undefined} />
            <span aria-hidden className="absolute left-0 top-[1.9rem] h-px w-5 bg-sky-200" />
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <h3 className="flex items-center gap-2 text-sm font-bold">
                  <span className={`size-2 rounded-full ${tone}`} />Level {level}
                </h3>
                <strong className="break-all text-base tabular-nums text-emerald-700">{currency.format(earnings.earningsByLevel[key])}</strong>
              </div>
              <p className="text-xs text-slate-600">{label}{count != null && ` · ${count} ${count === 1 ? "member" : "members"}`}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs">
                {plan && <span className="font-semibold text-sky-800">{rate}% of bet · {plan.feeSharePercent}% of fee</span>}
                <span className="text-slate-600">{credits} {credits === 1 ? "credit" : "credits"}</span>
              </div>
            </div>
          </li>;
        })}
      </ol>
      <p className="mt-3 text-xs leading-5 text-slate-600">
        You earn a share of the {commissionPlan.platformFeePercent}% platform fee on eligible settled bets. First-deposit rewards are separate.
      </p>
    </div>
  </section>;
}

export function ReferralHistory({ status }: { status: ReferralStatus | null }) {
  const [pages, setPages] = useState<(number | null)[]>([null]);
  const [snapshot, setSnapshot] = useState<{
    before: number | null;
    attempt: number;
    data?: ReferralPage;
    error?: string;
  }>();
  const [attempt, retry] = useState(0);
  const before = pages[pages.length - 1];
  const current = snapshot?.before === before && snapshot.attempt === attempt ? snapshot : undefined;
  const result = snapshot?.data;
  const error = current?.error;
  const commissionCount = status?.earnings.commissionCount;
  const directCount = status?.referredUserCount;
  useEffect(() => {
    const controller = new AbortController();
    if (commissionCount === undefined) return;
    api.get<ReferralPage>("/api/auth/referral/history", {
      params: before === null ? {} : { before }, signal: controller.signal,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setSnapshot({ before, attempt, data });
    }).catch(err => {
      if (!controller.signal.aborted) setSnapshot({ before, attempt, error: getApiErrorMessage(err) });
    });
    return () => controller.abort();
  }, [before, attempt, commissionCount, directCount]);

  if (!status) return null;

  return <section className="space-y-3 border-y border-slate-200 bg-white p-3 text-slate-900">
    <dl className="grid grid-cols-2 gap-2 text-center">
      {([["Direct invites", result?.total], ["Total earnings", result?.totalEarnings == null ? undefined : currency.format(result.totalEarnings)]] as const).map(([label, count]) =>
        <div key={label} className="rounded-lg bg-sky-50 p-2"><dt className="text-xs text-slate-600">{label}</dt>
          <dd className="break-all text-xl font-bold">{count ?? "—"}</dd></div>)}
    </dl>
    {result?.depositRewards != null && <p className="flex flex-wrap justify-between gap-1 px-1 text-sm text-slate-600">
      First-deposit rewards <strong>{currency.format(result.depositRewards)}</strong>
    </p>}
    {status && <CommissionTree status={status} members={result?.membersByLevel} />}
    <h2 className="font-semibold">Direct invite history</h2>
    {error ? <div role="alert">{error} <button className="text-sky-700" onClick={() => retry(n => n + 1)}>Retry</button></div>
      : !current || !result ? <p role="status">Loading referrals…</p>
      : result.entries.length ? <ul className="divide-y">{result.entries.map(entry =>
        <li key={entry.publicId} className="flex items-center justify-between gap-2 py-2 text-sm">
          <span className="min-w-0 truncate">{entry.name}<small className="block text-slate-500">ID {entry.publicId}</small></span>
          <time className="shrink-0 text-xs text-slate-600" dateTime={entry.createdAt}>{joinedDate.format(new Date(entry.createdAt))} IST</time>
        </li>)}</ul> : <p className="text-sm text-slate-600">No referrals found.</p>}
    {(pages.length > 1 || result?.next != null) && <nav aria-label="Referral history pages" className="flex justify-between text-sm text-sky-700">
      <button disabled={pages.length === 1} onClick={() => setPages(p => p.slice(0, -1))}>Previous</button>
      <button disabled={!current || result?.next == null} onClick={() => { if (result?.next != null) setPages(p => [...p, result.next]); }}>Next</button>
    </nav>}
  </section>;
}
