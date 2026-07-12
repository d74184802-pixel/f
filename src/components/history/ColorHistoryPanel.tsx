"use client";

import { ColorRoundResultsList } from "@/src/components/history/ColorRoundResultsList";
import { UserBetHistoryList } from "@/src/components/history/UserBetHistoryList";

export function ColorHistoryPanel() {
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <h2 className="mb-1 text-base font-bold text-slate-900">My bets</h2>
        <p className="mb-3 text-[10px] text-slate-400">Red / green / violet and number bets only.</p>
        <UserBetHistoryList />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <ColorRoundResultsList title="Color round results" />
      </div>
    </div>
  );
}
