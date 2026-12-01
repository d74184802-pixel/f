import { routes } from "@/src/config/routes";
import {
  LOCK_BEFORE_END_SECONDS,
  MAX_BET_AMOUNT,
  MIN_BET_AMOUNT,
  NUMBER_MULTIPLIER_SPECIAL,
  NUMBER_MULTIPLIER_STANDARD,
  ROUND_DURATION_SECONDS,
} from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";

export type GameRulesId =
  | "general"
  | "fast-parity"
  | "aviator"
  | "bomb"
  | "dice"
  | "plinko"
  | "roulette"
  | "andar-bahar"
  | "teen-patti"
  | "horse-racing"
  | "monopoly";

export interface GameRuleSection {
  title: string;
  bullets: string[];
}

export interface GameRulesDefinition {
  id: GameRulesId;
  title: string;
  subtitle: string;
  sections: GameRuleSection[];
  /** Show color parity chart (0–9 → colors). */
  showColorChart?: boolean;
  /** Show referral program block. */
  showReferral?: boolean;
}

const BET_RANGE = `${formatCurrency(MIN_BET_AMOUNT)} – ${formatCurrency(MAX_BET_AMOUNT)}`;

export const GAME_RULES: Record<GameRulesId, GameRulesDefinition> = {
  general: {
    id: "general",
    title: "Game Rules",
    subtitle: "How Fastwin games work",
    showReferral: true,
    sections: [
      {
        title: "Getting started",
        bullets: [
          "Open any game from Home, set your stake, and confirm the bet.",
          `Stake limits are typically ${BET_RANGE} (game-specific limits may apply).`,
          "Wins are credited to your wallet instantly after the round settles.",
          "Tap Rules on any game page for that game’s full guide.",
        ],
      },
      {
        title: "Fair play",
        bullets: [
          "One account per player. Multiple accounts may be blocked.",
          "Results are settled by the server — refresh if your connection drops mid-round.",
          "Check My Order / History for past bets and payouts.",
        ],
      },
    ],
  },

  "fast-parity": {
    id: "fast-parity",
    title: "Fast Parity Rules",
    subtitle: "Color & number rounds",
    showColorChart: true,
    showReferral: true,
    sections: [
      {
        title: "How to play",
        bullets: [
          `Each round lasts ${ROUND_DURATION_SECONDS} seconds. Watch the countdown.`,
          `Tap a color (Red, Green, Violet) or a number (0–9) before betting closes in the last ${LOCK_BEFORE_END_SECONDS} seconds.`,
          "Enter your stake and confirm. The amount is deducted from your wallet.",
          "When the round ends, a winning number and color are revealed. Winnings credit instantly.",
        ],
      },
      {
        title: "Round timing",
        bullets: [
          `Betting is open for the first ${ROUND_DURATION_SECONDS - LOCK_BEFORE_END_SECONDS} seconds.`,
          `In the final ${LOCK_BEFORE_END_SECONDS} seconds, bets lock — no new wagers.`,
        ],
      },
      {
        title: "Color bets",
        bullets: [
          "Red / Green / Violet — you win if the result color matches.",
          "Check the in-game color odds labels for exact multipliers.",
        ],
      },
      {
        title: "Number bets",
        bullets: [
          `Numbers 1, 2, 3, 4, 6, 7, 8, 9 pay ${NUMBER_MULTIPLIER_STANDARD}×.`,
          `Numbers 0 and 5 pay ${NUMBER_MULTIPLIER_SPECIAL}×.`,
          "Even numbers map to Red, odd to Green; 0 & 5 are Violet.",
        ],
      },
    ],
  },

  aviator: {
    id: "aviator",
    title: "Aviator Rules",
    subtitle: "Cash out before the plane flies away",
    sections: [
      {
        title: "How to play",
        bullets: [
          "Place one or two bets before the round takes off.",
          "The multiplier climbs as the plane flies. Cash out anytime before it crashes.",
          "If you cash out in time, you receive stake × cash-out multiplier.",
          "If the plane crashes before you cash out, that bet is lost.",
        ],
      },
      {
        title: "Tips",
        bullets: [
          "You can set an auto cash-out multiplier before takeoff.",
          "Watch recent crash history for pace — past rounds don’t guarantee the next.",
          `Typical stakes start from ${formatCurrency(MIN_BET_AMOUNT)}.`,
        ],
      },
    ],
  },

  bomb: {
    id: "bomb",
    title: "Bomb Rules",
    subtitle: "Reveal tiles · dodge mines · cash out",
    sections: [
      {
        title: "How to play",
        bullets: [
          "Choose your stake and start a round on the mine grid.",
          "Tap safe tiles to raise your multiplier. Avoid bombs.",
          "Cash out anytime to lock in current winnings.",
          "Hitting a bomb ends the round and loses the stake.",
        ],
      },
      {
        title: "Tips",
        bullets: [
          "Higher risk setups (more mines) can pay higher multipliers.",
          "You can set a target multiplier for guided play where available.",
          "Unconfirmed picks settle when you cash out or hit a bomb.",
        ],
      },
    ],
  },

  dice: {
    id: "dice",
    title: "Dice Rules",
    subtitle: "Low · High · Exact",
    sections: [
      {
        title: "How to play",
        bullets: [
          "Pick LOW (1–3), HIGH (4–6), or an exact face (1–6).",
          "Set your stake and tap Bet to roll.",
          "You win if the rolled number matches your selection.",
          "Exact number bets pay higher than Low/High.",
        ],
      },
      {
        title: "Payouts",
        bullets: [
          "Low / High are even-chance style bets with lower multipliers.",
          "Exact face is harder — higher multiplier when you hit.",
          "Result and payout show as soon as the roll settles.",
        ],
      },
    ],
  },

  plinko: {
    id: "plinko",
    title: "Plinko Rules",
    subtitle: "Drop the ball · land a multiplier",
    sections: [
      {
        title: "How to play",
        bullets: [
          "Set your stake and drop the ball down the peg board.",
          "The ball bounces randomly until it lands in a multiplier bucket.",
          "Your payout is stake × bucket multiplier.",
          "Center buckets usually pay less; edge buckets can pay more.",
        ],
      },
      {
        title: "Tips",
        bullets: [
          "Watch the bucket row before you drop — multipliers are shown on the board.",
          "Each drop is independent of the previous one.",
        ],
      },
    ],
  },

  roulette: {
    id: "roulette",
    title: "Roulette Rules",
    subtitle: "European single-zero wheel",
    sections: [
      {
        title: "How to play",
        bullets: [
          "Choose a bet: Red, Black, or an exact number (0–36).",
          "Confirm stake and spin. The wheel settles on one pocket.",
          "Color bets win when the pocket color matches (0 is green).",
          "Exact number bets pay the highest multiplier when you hit.",
        ],
      },
      {
        title: "Payouts",
        bullets: [
          "Red / Black are even-money style bets.",
          "Straight number hits pay up to 36× (game payout applies).",
          "Green 0 loses color bets unless you bet the number 0.",
        ],
      },
    ],
  },

  "andar-bahar": {
    id: "andar-bahar",
    title: "Andar Bahar Rules",
    subtitle: "Pick a side · joker decides · 1.96×",
    sections: [
      {
        title: "How to play",
        bullets: [
          "Tap Andar or Bahar to choose your side.",
          "Set your stake and tap Deal cards.",
          "A joker card is revealed. Cards are dealt to Andar and Bahar.",
          "If the joker’s rank matches your side first, you win at 1.96×.",
        ],
      },
      {
        title: "Tips",
        bullets: [
          "You must pick a side before dealing.",
          "Wrong side = stake lost for that round.",
          "Check My Order for side, stake, and result.",
        ],
      },
    ],
  },

  "teen-patti": {
    id: "teen-patti",
    title: "Teen Patti Rules",
    subtitle: "Back the stronger 3-card hand · 1.96×",
    sections: [
      {
        title: "How to play",
        bullets: [
          "Choose Player or Dealer before the deal.",
          "Set your stake and confirm the bet.",
          "Both sides receive a 3-card hand. The stronger hand wins.",
          "If your backed side wins, you are paid 1.96×.",
        ],
      },
      {
        title: "Tips",
        bullets: [
          "Tie rounds follow the game’s settle rules shown in the result banner.",
          "Hands are revealed after the deal animation completes.",
        ],
      },
    ],
  },

  "horse-racing": {
    id: "horse-racing",
    title: "Horse Racing Rules",
    subtitle: "Back a winner · up to 12×",
    sections: [
      {
        title: "How to play",
        bullets: [
          "Pick a horse and set your stake.",
          "Start the race and watch the horses finish.",
          "If your horse finishes first, you win at the listed multiplier.",
          "Other finishes lose the stake for that race.",
        ],
      },
      {
        title: "Tips",
        bullets: [
          "Odds differ by horse — higher payout usually means longer odds.",
          "Each race is a new round; previous results don’t affect the next.",
        ],
      },
    ],
  },

  monopoly: {
    id: "monopoly",
    title: "Monopoly Rules",
    subtitle: "Spin the board for multipliers",
    sections: [
      {
        title: "How to play",
        bullets: [
          "Set your stake and spin the Monopoly-style board.",
          "The spinner stops on a tile with a label or multiplier.",
          "Winning tiles credit stake × multiplier (or prize label).",
          "Losing tiles return no profit for that spin.",
        ],
      },
      {
        title: "Tips",
        bullets: [
          "Read the tile labels before you spin.",
          "Settled results appear in My Order after each spin.",
        ],
      },
    ],
  },
};

const PATH_TO_RULES: { path: string; id: GameRulesId }[] = [
  { path: routes.game, id: "fast-parity" },
  { path: routes.aviator, id: "aviator" },
  { path: routes.bomb, id: "bomb" },
  { path: routes.dice, id: "dice" },
  { path: routes.plinko, id: "plinko" },
  { path: routes.roulette, id: "roulette" },
  { path: routes.andarBahar, id: "andar-bahar" },
  { path: routes.teenPatti, id: "teen-patti" },
  { path: routes.horseRacing, id: "horse-racing" },
  { path: routes.monopoly, id: "monopoly" },
];

/** Resolve which rules to show from the current pathname. */
export function getGameRulesIdForPath(pathname: string | null): GameRulesId {
  if (!pathname) return "general";
  const match = PATH_TO_RULES.find(
    (entry) => pathname === entry.path || pathname.startsWith(`${entry.path}/`),
  );
  return match?.id ?? "general";
}

export function getGameRules(id: GameRulesId): GameRulesDefinition {
  return GAME_RULES[id] ?? GAME_RULES.general;
}
