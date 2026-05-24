import type { GameRound } from "@/src/types/game.types";

type RoundLabelInput =
  | Pick<GameRound, "id">
  | { roundId: string; id?: string }
  | null
  | undefined;

export function formatRoundLabel(round: RoundLabelInput): string {
  if (!round) {
    return "—";
  }

  if ("roundId" in round && round.roundId) {
    return round.roundId;
  }

  return round.id ?? "—";
}

export function getRoundId(round: Pick<GameRound, "id"> | null | undefined): string {
  return round?.id ?? "";
}
