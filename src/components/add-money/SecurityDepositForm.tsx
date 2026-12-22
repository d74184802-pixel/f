"use client";

import { useEffect, useState } from "react";
import { api } from "@/src/api/axios";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { formatCurrency } from "@/src/utils/formatCurrency";

const endpoint = "/api/agent/payment-settings";
type Settings = { reportedSecurityDeposit: string | null };

export function SecurityDepositForm() {
  const [amount, setAmount] = useState("");
  const [saved, setSaved] = useState<string | null>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const valid = /^\d{1,10}(?:\.\d{1,2})?$/.test(amount) && Number(amount) > 0;

  useEffect(() => {
    const controller = new AbortController();
    api.get<Settings>(endpoint, { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      setSaved(data.reportedSecurityDeposit ?? null);
      setAmount(data.reportedSecurityDeposit ?? "");
    }).catch(e => {
      if (!controller.signal.aborted) setError(getSafeApiErrorMessage(e));
    });
    return () => controller.abort();
  }, [retry]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || busy || saved === undefined || Number(saved) === Number(amount)) return;
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch<Settings>(endpoint, { reportedSecurityDeposit: amount });
      setSaved(data.reportedSecurityDeposit);
    } catch (e) {
      setError(getSafeApiErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900">
      <h2 className="text-base font-bold">Security deposit</h2>
      <label htmlFor="security-deposit" className="block">Please enter the security amount you have deposited.</label>
      <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 focus-within:border-sky-500">
        <span aria-hidden="true">₹</span>
        <input id="security-deposit" inputMode="decimal" placeholder="0.00" required
          className="min-w-0 flex-1 py-3 text-base outline-none"
          disabled={busy || saved === undefined} value={amount}
          onChange={event => { setAmount(event.target.value.trim()); setError(""); }} />
      </div>
      <p className="text-xs text-slate-600">Report your total deposit. This does not change your wallet balance.</p>
      {amount && !valid && <p role="alert" className="text-red-700">Enter a positive amount with up to 10 digits and 2 decimal places.</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <p role="status" className="font-medium text-emerald-700">
        {saved && <>Saved deposit: {formatCurrency(Number(saved))}</>}
      </p>
      {error && saved === undefined ? (
        <button type="button" onClick={() => { setError(""); setRetry(n => n + 1); }}>Retry</button>
      ) : (
        <button disabled={!valid || busy || saved === undefined || Number(saved) === Number(amount)}
          className="min-h-11 w-full rounded-lg bg-[#078bfa] font-semibold text-white disabled:bg-slate-400">
          {busy ? "Saving…" : saved === undefined ? "Loading…" : "Save deposit"}
        </button>
      )}
    </form>
  );
}
