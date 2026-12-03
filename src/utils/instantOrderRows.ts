import type { InstantGameId, InstantPlayResponse } from "@/src/types/instant.types";
import type { GameOrderRow, InstantSessionOrder, OrderSelectTone } from "@/src/types/gameOrders.types";

const BOT_MASKS = ["***732", "***098", "***421", "***556", "***811", "***204", "***619", "***337"];

const INSTANT_AMOUNTS = [10, 20, 50, 100, 250, 500];

const DICE_SELECTS = ["L", "H", "1", "2", "3", "4", "5", "6"];
const PLINKO_SELECTS = ["0.5×", "1×", "2×", "3×", "5×"];
const WHEEL_SELECTS = ["0×", "0.5×", "1×", "2×", "5×", "10×"];
const BOMB_SELECTS = ["2×", "3×", "5×", "8×", "10×"];
const ROULETTE_SELECTS = ["RED", "BLACK", "ODD", "EVEN", "7", "17"];
const ANDAR_BAHAR_SELECTS = ["ANDAR", "BAHAR"];
const TEEN_PATTI_SELECTS = ["PLAYER", "DEALER"];
const HORSE_SELECTS = ["#1", "#2", "#3", "#4", "#5"];
const MONOPOLY_SELECTS = ["1×", "2×", "5×", "10×"];

function hashSeed(seed: string): number {
  let hash = 0;

  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  return hash;
}

function selectsForGame(game: InstantGameId): string[] {
  if (game === "dice") return DICE_SELECTS;
  if (game === "plinko") return PLINKO_SELECTS;
  if (game === "wheel") return WHEEL_SELECTS;
  if (game === "roulette") return ROULETTE_SELECTS;
  if (game === "andar-bahar") return ANDAR_BAHAR_SELECTS;
  if (game === "teen-patti") return TEEN_PATTI_SELECTS;
  if (game === "horse-racing") return HORSE_SELECTS;
  if (game === "monopoly") return MONOPOLY_SELECTS;
  return BOMB_SELECTS;
}

function toneForSelect(game: InstantGameId, select: string): OrderSelectTone {
  if (game === "bomb") return "rose";
  if (game === "dice") return select === "L" || select === "H" ? "sky" : "amber";
  if (game === "plinko") return "emerald";
  if (game === "andar-bahar") return "sky";
  if (game === "teen-patti") return "emerald";
  return "amber";
}

export function formatInstantChoice(game: InstantGameId, choice: Record<string, unknown>, outcome: Record<string, unknown>): {
  select: string;
  selectTone: OrderSelectTone;
} {
  if (game === "dice") {
    const mode = String(choice.mode ?? "low");
    if (mode === "exact") {
      return { select: String(choice.value ?? outcome.roll ?? "?"), selectTone: "amber" };
    }
    return { select: mode === "high" ? "H" : "L", selectTone: "sky" };
  }

  if (game === "bomb") {
    const multiplier = outcome.multiplier ?? choice.targetMultiplier;
    return {
      select: multiplier ? `${multiplier}×` : "Mine",
      selectTone: "rose",
    };
  }

  if (game === "plinko") {
    const slot = outcome.slot ?? outcome.multiplier;
    return { select: slot ? `${slot}×` : "Drop", selectTone: "emerald" };
  }

  if (game === "roulette") {
    const bet = String(choice.bet ?? "");
    return {
      select: bet === "number" ? String(choice.number ?? outcome.spin ?? "?") : bet.toUpperCase() || "SPIN",
      selectTone: "amber",
    };
  }

  if (game === "andar-bahar") {
    return { select: String(choice.side ?? "").toUpperCase() || "SIDE", selectTone: "sky" };
  }

  if (game === "teen-patti") {
    const raw = String(choice.bet ?? "");
    const select =
      raw === "Beter" || raw.toLowerCase() === "dealer"
        ? "DEALER"
        : raw.toLowerCase() === "player"
          ? "PLAYER"
          : raw.toUpperCase() || "HAND";
    return { select, selectTone: "emerald" };
  }

  if (game === "horse-racing") {
    const horse = typeof choice.horse === "number" ? choice.horse + 1 : null;
    return { select: horse ? `#${horse}` : "RACE", selectTone: "amber" };
  }

  const segment = outcome.segment ?? outcome.multiplier;
  return { select: segment ? `${segment}×` : "Spin", selectTone: "amber" };
}

export function instantPlayToSessionOrder(
  game: InstantGameId,
  result: InstantPlayResponse,
): InstantSessionOrder {
  const { select, selectTone } = formatInstantChoice(game, result.choice, result.outcome);
  const roundId = result.roundId ?? result.betId;

  return {
    id: result.betId,
    game,
    roundId,
    amount: result.amount,
    select,
    selectTone,
    status: result.won ? "won" : result.status === "active" ? "pending" : "lost",
    payout: result.payout,
    createdAt: new Date().toISOString(),
  };
}

export function sessionOrderToRow(order: InstantSessionOrder, maskedUser: string): GameOrderRow {
  return {
    id: order.id,
    period: order.roundId.slice(-6).toUpperCase(),
    user: maskedUser,
    select: order.select,
    selectTone: order.selectTone,
    point: order.amount,
    isMe: true,
  };
}

export function buildInstantBotOrders(game: InstantGameId, seed: string, count: number): GameOrderRow[] {
  if (!seed || count <= 0) {
    return [];
  }

  const hash = hashSeed(`${game}:${seed}`);
  const selects = selectsForGame(game);
  const createdAt = Date.now();

  return Array.from({ length: count }, (_, index) => {
    const mask = BOT_MASKS[(hash + index * 13) % BOT_MASKS.length] ?? "***000";
    const select = selects[(hash + index * 7) % selects.length] ?? "?";
    const amount = INSTANT_AMOUNTS[(hash + index * 3) % INSTANT_AMOUNTS.length] ?? 10;

    return {
      id: `bot-${game}-${seed}-${index}`,
      period: seed.slice(-6).toUpperCase(),
      user: mask,
      select,
      selectTone: toneForSelect(game, select),
      point: amount,
      isBot: true,
      isMe: false,
    };
  });
}

export function mergeInstantEveryoneOrders(
  real: GameOrderRow[],
  game: InstantGameId,
  seed: string,
  minimum = 6,
): GameOrderRow[] {
  if (real.length >= minimum) {
    return real.slice(0, 50);
  }

  const existingUsers = new Set(real.map((row) => row.user));
  const bots = buildInstantBotOrders(game, seed, minimum - real.length).filter(
    (row) => !existingUsers.has(row.user),
  );

  return [...real, ...bots].slice(0, 50);
}
