import type { GameArtVariant } from "@/src/config/games";

export const GAME_ART_THEMES: Record<
  GameArtVariant,
  { background: string; backgroundImage?: string }
> = {
  crash: {
    background: "#1e1145",
    backgroundImage: "linear-gradient(135deg, #1e1145 0%, #312e81 50%, #0f172a 100%)",
  },
  parity: {
    background: "#6d28d9",
    backgroundImage: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 50%, #5b21b6 100%)",
  },
  bomb: {
    background: "#7f1d1d",
    backgroundImage: "linear-gradient(135deg, #450a0a 0%, #7f1d1d 50%, #1c1917 100%)",
  },
  dice: {
    background: "#2563eb",
    backgroundImage: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #1d4ed8 100%)",
  },
  plinko: {
    background: "#0d9488",
    backgroundImage: "linear-gradient(135deg, #134e4a 0%, #0d9488 50%, #115e59 100%)",
  },
  wheel: {
    background: "#ea580c",
    backgroundImage: "linear-gradient(135deg, #7c2d12 0%, #ea580c 50%, #c2410c 100%)",
  },
};
