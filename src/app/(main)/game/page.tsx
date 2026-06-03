"use client";

import { AppShell } from "@/src/components/layout/AppShell";
import { GameSection } from "@/src/components/game/GameSection";

export default function GamePage() {
  return (
    <AppShell>
      <GameSection />
    </AppShell>
  );
}
