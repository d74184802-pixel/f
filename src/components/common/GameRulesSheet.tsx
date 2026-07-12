"use client";

import { usePathname } from "next/navigation";
import { BottomSheet } from "@/src/components/common/BottomSheet";
import { GameRulesContent } from "@/src/components/common/GameRulesContent";
import { getGameRules, getGameRulesIdForPath } from "@/src/config/gameRules";
import { useReferral } from "@/src/hooks/useReferral";

interface GameRulesSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GameRulesSheet({ isOpen, onClose }: GameRulesSheetProps) {
  const pathname = usePathname();
  const { status } = useReferral();
  const gameId = getGameRulesIdForPath(pathname);
  const rules = getGameRules(gameId);

  return (
    <BottomSheet isOpen={isOpen} title={rules.title} onClose={onClose}>
      <GameRulesContent gameId={gameId} referralStatus={status} />
    </BottomSheet>
  );
}
