import type { ColorChoice, NumberChoice } from "@/src/types/game.types";
import type { OrderRow, RoundOrderBet } from "@/src/types/roundOrder.types";

const BOT_MASKS = [
  "***732",
  "***098",
  "***421",
  "***556",
  "***811",
  "***204",
  "***619",
  "***337",
  "***885",
  "***142",
];

const BOT_COLORS: ColorChoice[] = ["green", "green", "red", "violet", "green", "red"];
const BOT_AMOUNTS = [
  50, 100, 150, 200, 250, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 4000, 5000,
];

function hashRoundSeed(roundId: string): number {
  let hash = 0;

  for (let i = 0; i < roundId.length; i += 1) {
    hash = (hash * 31 + roundId.charCodeAt(i)) >>> 0;
  }

  return hash;
}

export function buildBotOrders(roundId: string, count: number): RoundOrderBet[] {
  if (!roundId || count <= 0) {
    return [];
  }

  const seed = hashRoundSeed(roundId);
  const createdAt = new Date().toISOString();

  return Array.from({ length: count }, (_, index) => {
    const slot = (seed + index * 17) % BOT_MASKS.length;
    const color = BOT_COLORS[(seed + index) % BOT_COLORS.length];
    const amount = BOT_AMOUNTS[(seed + index * 3) % BOT_AMOUNTS.length];
    const useNumber = (seed + index) % 5 === 0;
    const number = useNumber ? (((seed + index) % 10) as NumberChoice) : null;

    return {
      id: `bot-${roundId}-${index}`,
      roundId,
      userId: `bot-${slot}`,
      isMe: false,
      user: BOT_MASKS[slot] ?? "***000",
      type: useNumber ? "NUMBER" : "COLOR",
      color: useNumber ? null : color.toUpperCase(),
      number,
      amount,
      createdAt,
      isBot: true,
    };
  });
}

export function mergeEveryoneOrders(
  real: OrderRow[],
  roundId: string,
  minimum = 6,
): OrderRow[] {
  if (real.length >= minimum) {
    return real.slice(0, 50);
  }

  const existingUsers = new Set(real.map((row) => row.user));
  const bots = buildBotOrders(roundId, minimum - real.length)
    .map((bet) => roundBetToOrderRow(bet, roundId))
    .filter((row) => !existingUsers.has(row.user));

  return [...real, ...bots].slice(0, 50);
}

export function roundBetToOrderRow(bet: RoundOrderBet, period: string): OrderRow {
  if (bet.type === "COLOR" && bet.color) {
    const color = bet.color.toLowerCase() as ColorChoice;

    return {
      id: bet.id,
      period,
      user: bet.user,
      select: color[0]?.toUpperCase() ?? "?",
      selectColor: color === "green" || color === "red" || color === "violet" ? color : "pending",
      point: bet.amount,
      isMe: bet.isMe,
      isBot: bet.isBot,
    };
  }

  if (bet.type === "NUMBER" && bet.number !== null) {
    const parity = bet.number % 2 === 0 ? "red" : "green";
    const selectColor: ColorChoice =
      bet.number === 0 || bet.number === 5 ? "violet" : parity;

    return {
      id: bet.id,
      period,
      user: bet.user,
      select: String(bet.number),
      selectColor,
      point: bet.amount,
      isMe: bet.isMe,
      isBot: bet.isBot,
    };
  }

  return {
    id: bet.id,
    period,
    user: bet.user,
    select: "?",
    selectColor: "pending",
    point: bet.amount,
    isMe: bet.isMe,
    isBot: bet.isBot,
  };
}
