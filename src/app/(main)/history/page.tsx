"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/src/components/layout/AppShell";
import { HistoryGameTabs, type HistoryGameTab } from "@/src/components/history/HistoryGameTabs";
import { ColorHistoryPanel } from "@/src/components/history/ColorHistoryPanel";
import { AviatorHistoryPanel } from "@/src/components/history/AviatorHistoryPanel";
import { FastwinPageHeader } from "@/src/components/home/fastwin/FastwinPageHeader";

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
      <div className="space-y-4 pb-2">
        <FastwinPageHeader
          eyebrow="Games"
          title="History"
          subtitle="Color game and Aviator are tracked separately."
        />

        <HistoryGameTabs active={tab} onChange={setTab} />

        {tab === "color" ? <ColorHistoryPanel /> : <AviatorHistoryPanel />}
      </div>
    </AppShell>
  );
}
