"use client";

import { useCallback, useEffect, useState } from "react";
import { Plane, Target } from "lucide-react";
import {
  clearAviatorForcedCrashApi,
  getAviatorForcedCrashApi,
  setAviatorForcedCrashApi,
} from "@/src/api/admin.api";
import { Button } from "@/src/components/common/Button";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

export function AdminAviatorCrashPanel() {
  const [crashPoint, setCrashPoint] = useState("2.00");
  const [forcedCrash, setForcedCrash] = useState<number | null>(null);
  const [roundPhase, setRoundPhase] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await getAviatorForcedCrashApi();
      setForcedCrash(data.forcedCrash);
      setRoundPhase(data.roundPhase);
      setError(null);
    } catch (loadError) {
      setError(getSafeApiErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => {
      void refresh();
    }, 3000);

    return () => window.clearInterval(interval);
  }, [refresh]);

  const handleSet = async () => {
    setIsSaving(true);
    setMessage(null);
    setError(null);

    try {
      const response = await setAviatorForcedCrashApi(Number(crashPoint));
      setForcedCrash(response.forcedCrash);
      setRoundPhase(response.roundPhase);
      setMessage(response.message ?? null);
    } catch (saveError) {
      setError(getSafeApiErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  };

  const handleClear = async () => {
    setIsSaving(true);
    setMessage(null);
    setError(null);

    try {
      const response = await clearAviatorForcedCrashApi();
      setForcedCrash(response.forcedCrash);
      setMessage(response.message ?? null);
    } catch (clearError) {
      setError(getSafeApiErrorMessage(clearError));
    } finally {
      setIsSaving(false);
    }
  };

  const canSet = roundPhase === "betting";

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-400/15 text-sky-200">
          <Plane size={18} />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200/80">Aviator</p>
          <h2 className="text-sm font-black">Force next crash</h2>
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-xs">
        <span className="text-slate-400">Round phase</span>
        <span className="font-semibold capitalize text-white">{roundPhase ?? "—"}</span>
      </div>

      {forcedCrash !== null ? (
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-100">
          <Target size={14} />
          Queued crash: <strong>{forcedCrash.toFixed(2)}x</strong>
        </div>
      ) : null}

      <label className="mb-3 block">
        <span className="mb-1 block text-xs font-semibold text-slate-300">Crash at (x)</span>
        <input
          type="number"
          min={1}
          max={100}
          step={0.01}
          value={crashPoint}
          onChange={(event) => setCrashPoint(event.target.value)}
          className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-sky-400/50"
          placeholder="2.00"
        />
      </label>

      <div className="flex gap-2">
        <Button
          type="button"
          className="flex-1"
          isLoading={isSaving}
          disabled={!canSet || isLoading}
          onClick={() => void handleSet()}
        >
          Set crash
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          isLoading={isSaving}
          disabled={forcedCrash === null || isLoading}
          onClick={() => void handleClear()}
        >
          Clear
        </Button>
      </div>

      {!canSet && !isLoading ? (
        <p className="mt-2 text-[11px] text-slate-400">Wait for betting phase (8s window) to queue a forced crash.</p>
      ) : null}

      {message ? <p className="mt-2 text-xs text-emerald-300">{message}</p> : null}
      {error ? <p className="mt-2 text-xs text-red-300">{error}</p> : null}
    </section>
  );
}
