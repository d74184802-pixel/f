"use client";

import { BottomSheet } from "@/src/components/common/BottomSheet";
import { GameRulesContent } from "@/src/components/common/GameRulesContent";
import { useReferral } from "@/src/hooks/useReferral";

interface GameRulesSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GameRulesSheet({ isOpen, onClose }: GameRulesSheetProps) {
  const { status } = useReferral();

  return (
    <BottomSheet isOpen={isOpen} title="Game Rules" onClose={onClose}>
      <GameRulesContent referralStatus={status} />
    </BottomSheet>
  );
}
