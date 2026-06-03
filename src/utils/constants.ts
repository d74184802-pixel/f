import type { ColorChoice, LeaderboardEntry, NumberChoice } from "@/src/types/game.types";
import type { PaymentMethod } from "@/src/types/wallet.types";

export const ROUND_DURATION_SECONDS = 30;
export const LOCK_BEFORE_END_SECONDS = 5;
export const RESULT_DISPLAY_MS = 1000;
export const MIN_BET_AMOUNT = 10;
export const MAX_BET_AMOUNT = 50_000;
export const NUMBER_MULTIPLIER = 9;
export const NUMBER_MULTIPLIER_SPECIAL = 4.5;
export const NUMBER_MULTIPLIER_STANDARD = 9;

export const COLOR_META: Record<
  ColorChoice,
  {
    label: string;
    multiplier: number;
    oddsLabel: string;
    joinLabel: string;
    className: string;
    glowClassName: string;
  }
> = {
  red: {
    label: "Red",
    multiplier: 2,
    oddsLabel: "1:2",
    joinLabel: "Join Red",
    className: "from-red-500 via-rose-500 to-red-700",
    glowClassName: "shadow-[0_0_36px_rgba(248,113,113,0.35)]",
  },
  green: {
    label: "Green",
    multiplier: 2,
    oddsLabel: "1:2",
    joinLabel: "Join Green",
    className: "from-emerald-400 via-green-500 to-emerald-700",
    glowClassName: "shadow-[0_0_36px_rgba(52,211,153,0.35)]",
  },
  violet: {
    label: "Violet",
    multiplier: 1.5,
    oddsLabel: "1:4.5",
    joinLabel: "Join Violet",
    className: "from-violet-400 via-fuchsia-500 to-purple-700",
    glowClassName: "shadow-[0_0_36px_rgba(167,139,250,0.38)]",
  },
};

export function colorGradientClass(color: ColorChoice): string {
  return `bg-gradient-to-br ${COLOR_META[color].className}`;
}

export const NUMBER_ODDS_LABEL = "1:9";

export const PARITY_NUMBER_ROWS: NumberChoice[][] = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9, 0],
];

export const QUICK_BET_AMOUNTS = [50, 100, 250, 500, 1000, 2500];

export const NUMBER_CHOICES: NumberChoice[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: "upi", label: "UPI Instant", detail: "Google Pay, PhonePe, Paytm", feeLabel: "0% fee" },
  { id: "card", label: "Card", detail: "Visa, Mastercard, Rupay", feeLabel: "1.5% fee" },
  { id: "bank", label: "Bank Transfer", detail: "IMPS / NEFT", feeLabel: "0% fee" },
];

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, player: "Aarav", color: "violet", amount: 2500, payout: 11250 },
  { rank: 2, player: "Mira", color: "green", amount: 3200, payout: 6400 },
  { rank: 3, player: "Dev", color: "red", amount: 2100, payout: 4200 },
  { rank: 4, player: "Rhea", color: "green", amount: 1800, payout: 3600 },
];
