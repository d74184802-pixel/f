import type { InstantGameId, InstantPlayResponse } from "@/src/types/instant.types";
import { formatCurrency } from "@/src/utils/formatCurrency";

const PLINKO_MULTIPLIERS = [0.3, 0.5, 1, 1.5, 2, 3, 5];

export function getInstantResultHeadline(result: InstantPlayResponse): string {
  if (result.won) {
    return "You won!";
  }
  if (result.payout > 0) {
    return "You lost on this drop";
  }
  return "No win this round";
}

export function getInstantResultDetail(game: InstantGameId, result: InstantPlayResponse): string {
  const bet = result.amount;

  switch (game) {
    case "bomb": {
      const mult = Number(result.outcome.multiplier ?? 0);
      if (result.won) {
        return `Cashed out at ${mult}× · Payout ${formatCurrency(result.payout)} · Profit ${formatCurrency(result.netChange)}`;
      }
      return `Hit a bomb · Bet lost${bet ? ` (${formatCurrency(bet)})` : ""}`;
    }
    case "dice": {
      const roll = result.outcome.roll;
      const mode = String(result.choice.mode ?? result.outcome.mode ?? "");
      const pick =
        mode === "exact" && result.choice.value
          ? `number ${result.choice.value}`
          : mode === "low"
            ? "LOW (1–3)"
            : "HIGH (4–6)";
      return `You picked ${pick} · Rolled ${roll} · ${result.won ? `${result.outcome.multiplier}× · Payout ${formatCurrency(result.payout)}` : "Did not match"}`;
    }
    case "plinko": {
      const bucket = typeof result.outcome.bucket === "number" ? result.outcome.bucket : 0;
      const mult = PLINKO_MULTIPLIERS[bucket] ?? Number(result.outcome.multiplier);
      if (result.won) {
        return `Landed ${mult}× · Payout ${formatCurrency(result.payout)} · Profit ${formatCurrency(result.netChange)}`;
      }
      if (result.payout > 0) {
        return `Landed ${mult}× · Returned ${formatCurrency(result.payout)} of ${formatCurrency(bet)} · Net ${formatCurrency(result.netChange)}`;
      }
      return `Landed ${mult}× · No payout`;
    }
    case "wheel": {
      const label = String(result.outcome.label ?? "—");
      return `Wheel stopped on ${label} · ${result.won ? `Payout ${formatCurrency(result.payout)}` : "No profit"}`;
    }
    case "roulette": {
      const spin = result.outcome.spin;
      const color = String(result.outcome.color ?? "");
      return `Landed on ${spin} ${color} · ${result.won ? `Payout ${formatCurrency(result.payout)}` : "No win"}`;
    }
    case "andar-bahar": {
      const joker = String(result.outcome.joker ?? "?");
      const winningSide = String(result.outcome.winningSide ?? "");
      return `Joker ${joker} matched on ${winningSide.toUpperCase()} · ${result.won ? `Payout ${formatCurrency(result.payout)}` : "Wrong side"}`;
    }
    case "teen-patti": {
      const winner = String(result.outcome.winner ?? "");
      return `${winner === "tie" ? "Tie" : `${winner.toUpperCase()} won the hand`} · ${result.won ? `Payout ${formatCurrency(result.payout)}` : "No win"}`;
    }
    case "horse-racing": {
      const mult = Number(result.outcome.multiplier ?? 0);
      return result.won
        ? `Your horse won at ${mult}× · Payout ${formatCurrency(result.payout)}`
        : "Your horse did not finish first";
    }
    case "monopoly": {
      const label = String(result.outcome.label ?? "—");
      return `Board stopped on ${label} · ${result.won ? `Payout ${formatCurrency(result.payout)}` : "No profit"}`;
    }
    default:
      return result.won ? `Payout ${formatCurrency(result.payout)}` : "Try again";
  }
}
