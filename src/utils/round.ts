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

/** Last 3 digits of period id for compact record labels (e.g. 202307191349 → 349). */
export function getRoundPeriodSuffix(roundId: string | null | undefined): string {
  if (!roundId) {
    return "—";
  }

  const digits = roundId.replace(/\D/g, "");

  if (digits.length >= 3) {
    return digits.slice(-3);
  }

  return roundId.slice(-3);
}
