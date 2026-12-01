import {
  LOCK_BEFORE_END_SECONDS,
  ROUND_DURATION_SECONDS,
} from "@/src/utils/constants";
import { deriveColorsFromNumber } from "@/src/utils/payout";
import type {
  Bet,
  ColorChoice,
  GameResult,
  GameRound,
  NumberChoice,
  PlaceBetPayload,
} from "@/src/types/game.types";

function wait(ms = 300): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export const CURRENT_ROUND_STORAGE_KEY = "Fastwin-current-round";
const PUBLISHED_RESULT_STORAGE_KEY = "Fastwin-published-result-by-round";

type PublishedResultByRound = Record<
  string,
  {
    number: NumberChoice;
    overrideColor: ColorChoice | null;
    publishedAt: string;
  }
>;

function readPublishedResultMap(): PublishedResultByRound {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(PUBLISHED_RESULT_STORAGE_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as PublishedResultByRound;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writePublishedResultMap(map: PublishedResultByRound): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    PUBLISHED_RESULT_STORAGE_KEY,
    JSON.stringify(map),
  );
}

function createRound(now = Date.now()): GameRound {
  const date = new Date(now);
  const compact = date.toISOString().slice(2, 10).replaceAll("-", "");
  const roundId = `BW-${compact}-${Math.floor(10_000 + Math.random() * 89_999)}`;

  return {
    id: roundId,
    startsAt: new Date(now).toISOString(),
    endsAt: new Date(now + ROUND_DURATION_SECONDS * 1000).toISOString(),
    phase: "betting",
  };
}

function readStoredRound(): GameRound | null {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = window.localStorage.getItem(CURRENT_ROUND_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as GameRound;
    if (!parsed?.id || !parsed?.startsAt || !parsed?.endsAt || !parsed?.phase)
      return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredRound(round: GameRound): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(CURRENT_ROUND_STORAGE_KEY, JSON.stringify(round));
}

export const gameService = {
  async getCurrentRound(): Promise<GameRound> {
    await wait(180);
    const now = Date.now();
    const stored = readStoredRound();
    if (stored) {
      const endsAt = new Date(stored.endsAt).getTime();
      if (Number.isFinite(endsAt) && endsAt > now) {
        return stored;
      }
    }

    const fresh = createRound(now);
    writeStoredRound(fresh);
    return fresh;
  },

  async createNextRound(): Promise<GameRound> {
    await wait(180);
    const round = createRound(Date.now());
    writeStoredRound(round);
    return round;
  },

  publishUpcomingResult(
    roundId: string,
    number: NumberChoice,
    overrideColor: ColorChoice | null,
  ): void {
    const map = readPublishedResultMap();
    map[roundId] = {
      number,
      overrideColor,
      publishedAt: new Date().toISOString(),
    };
    writePublishedResultMap(map);
  },

  getPublishedResult(roundId: string): GameResult | null {
    const map = readPublishedResultMap();
    const published = map[roundId];
    if (!published) return null;
    const derived = deriveColorsFromNumber(published.number);
    const colors = published.overrideColor
      ? Array.from(new Set([published.overrideColor, ...derived]))
      : derived;
    const color = (published.overrideColor ??
      colors[0] ??
      "red") as ColorChoice;

    return {
      roundId,
      number: published.number,
      colors,
      color,
      settledAt: new Date().toISOString(),
    };
  },

  clearPublishedResult(roundId: string): void {
    const map = readPublishedResultMap();
    if (!map[roundId]) return;
    delete map[roundId];
    writePublishedResultMap(map);
  },

  async placeBet(payload: PlaceBetPayload): Promise<Bet> {
    await wait(420);
    return {
      id: `bet_${Date.now()}`,
      roundId: payload.roundId,
      color: payload.color,
      number: payload.number,
      amount: payload.amount,
      placedAt: new Date().toISOString(),
      status: "pending",
      payout: 0,
    };
  },

  async generateResult(roundId: string): Promise<GameResult> {
    await wait(350);
    const number = Math.floor(Math.random() * 10) as NumberChoice;
    const colors = deriveColorsFromNumber(number);

    return {
      roundId,
      number,
      colors,
      color: colors[0],
      settledAt: new Date().toISOString(),
    };
  },

  getLockSeconds(): number {
    return LOCK_BEFORE_END_SECONDS;
  },
};
