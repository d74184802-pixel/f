import type { ColorChoice } from "@/src/types/game.types";

const API_COLORS = ["RED", "GREEN", "VIOLET"] as const;
export type ApiColor = (typeof API_COLORS)[number];

export function defaultApiColorsForNumber(number: number): ApiColor[] {
  if (number === 0) {
    return ["RED", "VIOLET"];
  }
  if (number === 5) {
    return ["GREEN", "VIOLET"];
  }
  return number % 2 === 0 ? ["RED"] : ["GREEN"];
}

export function uiColorToApi(color: ColorChoice): ApiColor {
  return color.toUpperCase() as ApiColor;
}

export function apiColorToUi(color: string): ColorChoice {
  const value = color.toLowerCase();
  if (value === "green" || value === "violet") {
    return value;
  }
  return "red";
}

export function normalizeApiColors(colors: string[] | undefined | null): ApiColor[] {
  if (!colors?.length) {
    return [];
  }

  return colors
    .map((color) => color.toUpperCase())
    .filter((color): color is ApiColor => API_COLORS.includes(color as ApiColor));
}

/** API may send `color` (string) or `colors` (string[]) — normalize for admin UI. */
export function outcomeColorsFromApi(outcome: {
  colors?: string[] | null;
  color?: string | null;
  number: number;
}): ApiColor[] {
  const fromList = normalizeApiColors(outcome.colors);
  if (fromList.length > 0) {
    return fromList;
  }

  if (outcome.color) {
    const single = outcome.color.toUpperCase() as ApiColor;
    if (API_COLORS.includes(single)) {
      if (outcome.number === 0) {
        return ["RED", "VIOLET"];
      }
      if (outcome.number === 5) {
        return ["GREEN", "VIOLET"];
      }
      return [single];
    }
  }

  return defaultApiColorsForNumber(outcome.number);
}

export function isDualColorNumber(number: number): boolean {
  return number === 0 || number === 5;
}

export function colorsForDualNumber(number: number, selected: ApiColor[]): ApiColor[] {
  const violet: ApiColor = "VIOLET";
  const primary: ApiColor = number === 0 ? "RED" : "GREEN";

  if (selected.includes(violet) && selected.includes(primary)) {
    return [primary, violet];
  }
  if (selected.includes(violet)) {
    return [violet];
  }
  if (selected.includes(primary)) {
    return [primary];
  }

  return selected.length > 0 ? selected : defaultApiColorsForNumber(number);
}

export function toggleDualColor(number: number, current: ApiColor[], color: ApiColor): ApiColor[] {
  const primary: ApiColor = number === 0 ? "RED" : "GREEN";
  const next = new Set(current);

  if (color === primary || color === "VIOLET") {
    if (next.has(color)) {
      next.delete(color);
    } else {
      next.add(color);
    }
  }

  const resolved = colorsForDualNumber(number, Array.from(next));
  return resolved.length > 0 ? resolved : defaultApiColorsForNumber(number);
}

export function colorsEqual(left: string[], right: string[]): boolean {
  const a = normalizeApiColors(left).join(",");
  const b = normalizeApiColors(right).join(",");
  return a === b;
}
