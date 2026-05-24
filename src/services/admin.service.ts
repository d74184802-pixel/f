import { calculatePayout } from "@/src/utils/payout";
import type { Bet, ColorChoice, GameResult, GameRound, NumberChoice } from "@/src/types/game.types";

export interface RiskRow {
  number: NumberChoice;
  colors: ColorChoice[];
  totalStake: number;
  totalPayout: number;
  profitLoss: number;
  allowed: boolean;
}

export interface RiskReport {
  rows: RiskRow[];
  safest: RiskRow | null;
}

function buildHypotheticalResult(round: GameRound, number: NumberChoice): GameResult {
  // Colors are derived elsewhere during payout calc via result.colors
  // Here we keep it minimal; caller should pass colors if needed in UI.
  return {
    roundId: round.id,
    number,
    colors: [],
    color: "red",
    settledAt: new Date().toISOString(),
  };
}

export const adminService = {
  computeRiskReport(systemBalance: number, round: GameRound, bets: Bet[], deriveColors: (n: NumberChoice) => ColorChoice[]): RiskReport {
    const totalStake = bets.reduce((sum, b) => sum + b.amount, 0);

    const rows: RiskRow[] = (Array.from({ length: 10 }, (_, i) => i) as NumberChoice[]).map((number) => {
      const colors = deriveColors(number);
      const result: GameResult = {
        ...buildHypotheticalResult(round, number),
        colors,
        color: colors[0] ?? "red",
      };

      const totalPayout = bets.reduce((sum, bet) => sum + calculatePayout(bet, result).totalPayout, 0);
      const profitLoss = totalStake - totalPayout;
      const allowed = systemBalance + profitLoss >= 0;

      return {
        number,
        colors,
        totalStake,
        totalPayout,
        profitLoss,
        allowed,
      };
    });

    const allowedRows = rows.filter((r) => r.allowed);
    const safest = allowedRows.length
      ? allowedRows.reduce((best, row) => (row.profitLoss > best.profitLoss ? row : best), allowedRows[0]!)
      : null;

    return { rows, safest };
  },
};

