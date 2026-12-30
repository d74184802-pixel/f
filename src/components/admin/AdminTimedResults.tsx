"use client";
import { useEffect, useState } from "react";
import { watchParity } from "@/src/services/paritySync";
import { api, getApiErrorMessage } from "@/src/api/axios";

type Period = { id: string; game: string; startsAt: string; color: string; number: number | null };
export function AdminTimedResults({game}:{game?:string} = {}) {
  const [rows, setRows] = useState<Period[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [version, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await api.get<Period[]>("/api/admin/timed-results", { signal: controller.signal });
        if (!controller.signal.aborted) { setRows(response.data); setError(""); }
      } catch (err) {
        if (!controller.signal.aborted) setError(getApiErrorMessage(err));
      }
    }
    const stop = watchParity(load, 10000, game !== "SAPRE", true);
    return () => { controller.abort(); stop(); };
  }, [version, game]);
  async function save(row: Period, value: string) {
    if (!window.confirm("Save " + (value || "automatic result") + " for " + row.id + "?")) return;
    const reason = row.game === "PARITY" ? window.prompt("Reason for this change (1–250 characters)")?.trim() : undefined;
    if (row.game === "PARITY" && !reason) return;
    setSaving(true);
    try {
      await api.put("/api/admin/timed-results", { id: row.id, game: row.game, expected:row.number, reason, number: value === "" ? null : Number(value) });
      refresh(v => v + 1);
    } catch (err) { setError(getApiErrorMessage(err)); }
    finally { setSaving(false); }
  }
  return <section className="glass-card space-y-3 rounded-xl p-4">
    <h2 className="font-bold">Upcoming {game === "PARITY" ? "Parity" : game === "SAPRE" ? "Sapre" : "Parity and Sapre"} results</h2>
    {error && <p role="alert">{error}</p>}
    {rows.filter(row => !game || row.game === game).map(row => <label key={row.id} className="flex items-center justify-between gap-3 border-b py-2 text-sm">
      <span>{row.id}<small className="block">{new Date(row.startsAt).toLocaleTimeString()} · {row.number === null ? (row.game === "PARITY" ? "Automatic" : "Projected") : "Scheduled"} {row.color}</small></span>
      <select aria-label={"Result for " + row.id} disabled={saving} value={row.number ?? ""} onChange={e => void save(row, e.target.value)}>
        <option value="">Automatic</option>
        {Array.from({length:10}, (_, n) => <option key={n} value={n}>{n} · {n === 0 || n === 5 ? "Violet" : n % 2 ? "Green" : "Red"}</option>)}
      </select>
    </label>)}
  </section>;
}
