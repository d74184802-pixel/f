"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/src/components/layout/AppShell";
import { HistoryGameTabs, type HistoryGameTab } from "@/src/components/history/HistoryGameTabs";
import { ColorHistoryPanel } from "@/src/components/history/ColorHistoryPanel";
import { AviatorHistoryPanel } from "@/src/components/history/AviatorHistoryPanel";

export default function HistoryPage() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<HistoryGameTab>("color");

  useEffect(() => {
    const requested = searchParams.get("tab");
    if (requested === "aviator") {
      setTab("aviator");
    } else if (requested === "color") {
      setTab("color");
    }
  }, [searchParams]);

  return (
    <AppShell>
      <div className="space-y-3">
        <div>
          <h1 className="text-2xl font-black text-slate-950 dark:text-white">History</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Color game and Aviator are tracked separately.
          </p>
        </div>

        <HistoryGameTabs active={tab} onChange={setTab} />

        {tab === "color" ? <ColorHistoryPanel /> : <AviatorHistoryPanel />}
      </div>
    </AppShell>
  );
}
