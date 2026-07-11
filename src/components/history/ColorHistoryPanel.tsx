"use client";

import { ColorRoundResultsList } from "@/src/components/history/ColorRoundResultsList";
import { UserBetHistoryList } from "@/src/components/history/UserBetHistoryList";

export function ColorHistoryPanel() {
  return (
    <div className="flex flex-col gap-3">
      <div className="glass-card rounded-xl p-3">
        <h2 className="mb-1 text-base font-bold text-slate-950 dark:text-white">My bets</h2>
        <p className="mb-3 text-[10px] text-slate-400">Red / green / violet and number bets only.</p>
        <UserBetHistoryList />
      </div>

      <div className="glass-card overflow-hidden rounded-xl">
        <ColorRoundResultsList title="Color round results" />
      </div>
    </div>
  );
}
