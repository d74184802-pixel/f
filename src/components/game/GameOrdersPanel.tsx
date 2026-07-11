"use client";

import { GameOrdersSection } from "@/src/components/game/orders/GameOrdersSection";

interface GameOrdersPanelProps {
  roundId: string;
}

/** @deprecated Use GameOrdersSection with game="color" */
export function GameOrdersPanel({ roundId }: GameOrdersPanelProps) {
  return <GameOrdersSection game="color" roundId={roundId} />;
}
