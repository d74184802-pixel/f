import {
  AVIATOR_BETTING_SECONDS,
  AVIATOR_COOLDOWN_SECONDS,
} from "@/src/utils/aviator.constants";
import { mergeCrashHistory } from "@/src/utils/aviatorHistory";
import { multiplierAtElapsedMs, sampleCrashPoint } from "@/src/utils/aviatorMath";
import type {
  AviatorBet,
  AviatorBetSlot,
  AviatorCrashHistoryItem,
  AviatorGameState,
  AviatorRound,
} from "@/src/types/aviator.types";

type MockListener = (state: AviatorGameState) => void;

function createRoundId(): string {
  const compact = new Date().toISOString().slice(2, 10).replaceAll("-", "");
  return `AV-${compact}-${Math.floor(10_000 + Math.random() * 89_999)}`;
}

class AviatorMockEngine {
  private round: AviatorRound | null = null;

  private myBets: AviatorBet[] = [];

  private recentCrashes: AviatorCrashHistoryItem[] = [];

  private crashPoint = 1;

  private flyingStartedAt = 0;

  private timer: ReturnType<typeof setInterval> | null = null;

  private listeners = new Set<MockListener>();

  private balanceDeductions = new Map<string, number>();

  start(): void {
    if (this.timer) return;
    if (!this.round) {
      this.startBettingRound();
    }
    this.timer = setInterval(() => this.tick(), 120);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  subscribe(listener: MockListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  getState(): AviatorGameState {
    return {
      round: this.round ? { ...this.round, currentMultiplier: this.getDisplayMultiplier() } : null,
      myBets: [...this.myBets],
      recentCrashes: [...this.recentCrashes],
      liveCashouts: [],
    };
  }

  setExternalBets(bets: AviatorBet[]): void {
    this.myBets = bets;
    this.emit();
  }

  placeBet(input: {
    roundId: string;
    slot: AviatorBetSlot;
    amount: number;
    autoCashOut?: number;
    userId: string;
  }): AviatorBet {
    if (!this.round || this.round.id !== input.roundId || this.round.phase !== "betting") {
      throw new Error("Betting is closed for this round");
    }

    const existing = this.myBets.find(
      (bet) => bet.roundId === input.roundId && bet.slot === input.slot && bet.status !== "cancelled",
    );
    if (existing) {
      throw new Error("You already have a bet on this panel");
    }

    const bet: AviatorBet = {
      id: `mock_bet_${input.slot}_${Date.now()}`,
      roundId: input.roundId,
      slot: input.slot,
      amount: input.amount,
      autoCashOut: input.autoCashOut ?? null,
      status: "pending",
      placedAt: new Date().toISOString(),
    };

    this.myBets.push(bet);
    this.balanceDeductions.set(bet.id, input.amount);
    this.emit();
    return bet;
  }

  cashOut(input: { roundId: string; betId: string }): { bet: AviatorBet; multiplier: number } {
    if (!this.round || this.round.id !== input.roundId || this.round.phase !== "flying") {
      throw new Error("Cannot cash out right now");
    }

    const bet = this.myBets.find((item) => item.id === input.betId);
    if (!bet) {
      throw new Error("Bet not found");
    }
    if (bet.status === "cashed_out" || bet.status === "lost") {
      throw new Error("Bet already settled");
    }
    if (bet.status !== "active" && bet.status !== "pending") {
      throw new Error("Bet not found");
    }

    const multiplier = this.getDisplayMultiplier();
    if (multiplier < 1.01) {
      throw new Error("Too early to cash out");
    }

    bet.status = "cashed_out";
    bet.cashOutMultiplier = multiplier;
    bet.payout = Math.round(bet.amount * multiplier);
    this.emit();
    return { bet, multiplier };
  }

  private emit(): void {
    const state = this.getState();
    for (const listener of this.listeners) {
      listener(state);
    }
  }

  private getDisplayMultiplier(): number {
    if (!this.round) return 1;
    if (this.round.phase === "betting" || this.round.phase === "cooldown") return 1;
    if (this.round.phase === "crashed") return this.crashPoint;
    const elapsed = Date.now() - this.flyingStartedAt;
    const mult = multiplierAtElapsedMs(elapsed);
    return Math.min(mult, this.crashPoint);
  }

  private tick(): void {
    if (!this.round) {
      this.startBettingRound();
      return;
    }

    const now = Date.now();

    if (this.round.phase === "betting") {
      const bettingEnd = new Date(this.round.bettingEndsAt).getTime();
      if (now >= bettingEnd) {
        this.activateBets();
        this.crashPoint = sampleCrashPoint();
        this.flyingStartedAt = now;
        this.round = {
          ...this.round,
          phase: "flying",
          flyingStartedAt: new Date(now).toISOString(),
          currentMultiplier: 1,
        };
      }
      this.emit();
      return;
    }

    if (this.round.phase === "flying") {
      const mult = this.getDisplayMultiplier();
      this.round.currentMultiplier = mult;
      this.processAutoCashouts(mult);

      if (mult >= this.crashPoint) {
        this.crashRound();
      }
      this.emit();
      return;
    }

    if (this.round.phase === "crashed") {
      const crashedAt = this.round.crashedAt ? new Date(this.round.crashedAt).getTime() : now;
      if (now - crashedAt >= AVIATOR_COOLDOWN_SECONDS * 1000) {
        this.startBettingRound();
      }
      this.emit();
    }
  }

  private activateBets(): void {
    if (!this.round) return;
    for (const bet of this.myBets) {
      if (bet.roundId === this.round.id && bet.status === "pending") {
        bet.status = "active";
      }
    }
  }

  private processAutoCashouts(mult: number): void {
    if (!this.round) return;
    for (const bet of this.myBets) {
      if (bet.roundId !== this.round.id) continue;
      if (bet.status !== "active" && bet.status !== "pending") continue;
      if (!bet.autoCashOut || mult < bet.autoCashOut) continue;
      bet.status = "cashed_out";
      bet.cashOutMultiplier = bet.autoCashOut;
      bet.payout = Math.round(bet.amount * bet.autoCashOut);
    }
  }

  private crashRound(): void {
    if (!this.round) return;
    const now = new Date().toISOString();
    this.round = {
      ...this.round,
      phase: "crashed",
      crashedAt: now,
      crashPoint: this.crashPoint,
      currentMultiplier: this.crashPoint,
    };

    for (const bet of this.myBets) {
      if (bet.roundId !== this.round.id) continue;
      if (bet.status === "cashed_out") continue;
      if (bet.status === "active" || bet.status === "pending") {
        bet.status = "lost";
        bet.payout = 0;
      }
    }

    this.recentCrashes = mergeCrashHistory(
      [
        {
          roundId: this.round.id,
          roundNumber: this.round.roundNumber,
          crashPoint: this.crashPoint,
          settledAt: now,
        },
      ],
      this.recentCrashes,
    );

    this.round.roundNumber = (this.round.roundNumber ?? 0) + 1;
  }

  private startBettingRound(): void {
    const now = Date.now();
    const id = createRoundId();
    this.round = {
      id,
      roundNumber: (this.round?.roundNumber ?? 0) + 1,
      phase: "betting",
      bettingEndsAt: new Date(now + AVIATOR_BETTING_SECONDS * 1000).toISOString(),
      currentMultiplier: 1,
    };
    this.crashPoint = 1;
    this.myBets = this.myBets.filter((bet) => bet.roundId !== id);
    this.emit();
  }

  getMockBalanceAdjustment(): number {
    let delta = 0;
    for (const bet of this.myBets) {
      const deducted = this.balanceDeductions.get(bet.id) ?? 0;
      if (bet.status === "cashed_out" && bet.payout) {
        delta += bet.payout - deducted;
        this.balanceDeductions.delete(bet.id);
      }
      if (bet.status === "lost") {
        delta -= deducted;
        this.balanceDeductions.delete(bet.id);
      }
    }
    return delta;
  }
}

export const aviatorMockEngine = new AviatorMockEngine();
