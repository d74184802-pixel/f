import { COLOR_META, NUMBER_MULTIPLIER_SPECIAL, NUMBER_MULTIPLIER_STANDARD } from "@/src/utils/constants";
import type { Bet, ColorChoice, GameResult, NumberChoice } from "@/src/types/game.types";

export interface PayoutBreakdown {
  colorWin: boolean;
  numberWin: boolean;
  colorPayout: number;
  numberPayout: number;
  totalPayout: number;
}

export function deriveColorsFromNumber(number: NumberChoice): ColorChoice[] {
  if (number === 0) {
    return ["red", "violet"];
  }

  if (number === 5) {
    return ["green", "violet"];
  }

  return number % 2 === 0 ? ["red"] : ["green"];
}

export function getDisplayColorForNumber(number: NumberChoice): ColorChoice {
  if (number === 0 || number === 5) {
    return "violet";
  }

  return number % 2 === 0 ? "red" : "green";
}


export function getNumberMultiplier(number: NumberChoice): number {
  return number === 0 || number === 5 ? NUMBER_MULTIPLIER_SPECIAL : NUMBER_MULTIPLIER_STANDARD;
}

export function calculatePayout(bet: Bet, result: GameResult): PayoutBreakdown {
  const colorWin = bet.color ? result.colors.includes(bet.color) : false;
  const numberWin = bet.number !== null ? bet.number === result.number : false;
  const colorPayout = colorWin && bet.color ? Math.round(bet.amount * COLOR_META[bet.color].multiplier) : 0;
  const numberPayout = numberWin ? Math.round(bet.amount * getNumberMultiplier(result.number)) : 0;

  return {
    colorWin,
    numberWin,
    colorPayout,
    numberPayout,
    totalPayout: colorPayout + numberPayout,
  };
}
