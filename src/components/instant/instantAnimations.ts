import type { InstantGameId } from "@/src/types/instant.types";

export const PLINKO_DROP_MS = 2400;

export const INSTANT_ANIMATION_MS: Record<InstantGameId, number> = {
  bomb: 1100,
  dice: 1200,
  plinko: 4200,
  wheel: 2200,
  roulette: 2400,
  "andar-bahar": 1600,
  "teen-patti": 1600,
  "horse-racing": 2600,
  monopoly: 2400,
};

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
