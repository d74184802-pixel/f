import { routes } from "@/src/config/routes";

export type GameBadge = "hot" | "popular" | "trending";

export type GameArtVariant = "crash" | "parity" | "bomb" | "dice" | "plinko" | "wheel";

export interface GameDefinition {
  id: string;
  title: string;
  overlayTitle?: string;
  tagline: string;
  badge: GameBadge;
  duration?: string;
  art: GameArtVariant;
  href?: string;
  live?: boolean;
}

export const GAME_CATALOG: GameDefinition[] = [
  {
    id: "crash",
    title: "Aviator",
    overlayTitle: "Aviator",
    tagline: "Live & exciting",
    badge: "hot",
    art: "crash",
    href: routes.aviator,
    live: true,
  },
  {
    id: "fast-parity",
    title: "Fast Parity",
    overlayTitle: "Fast Parity",
    tagline: "Quick & exciting",
    badge: "popular",
    duration: "30 sec",
    art: "parity",
    href: routes.game,
    live: true,
  },
  {
    id: "bomb",
    title: "Bomb",
    overlayTitle: "Bomb",
    tagline: "Strategy game",
    badge: "trending",
    duration: "Instant",
    art: "bomb",
    href: routes.bomb,
    live: true,
  },
  {
    id: "dice",
    title: "Dice",
    overlayTitle: "Dice",
    tagline: "Roll & win",
    badge: "popular",
    duration: "Instant",
    art: "dice",
    href: routes.dice,
    live: true,
  },
  {
    id: "plinko",
    title: "Plinko",
    overlayTitle: "Plinko",
    tagline: "Drop & multiply",
    badge: "trending",
    duration: "Instant",
    art: "plinko",
    href: routes.plinko,
    live: true,
  },
  {
    id: "roulette",
    title: "Roulette",
    overlayTitle: "Roulette",
    tagline: "Spin to win",
    badge: "hot",
    duration: "Instant",
    art: "wheel",
    href: routes.roulette,
    live: true,
  },
  {
    id: "andar-bahar",
    title: "Andar Bahar",
    overlayTitle: "Andar Bahar",
    tagline: "Traditional",
    badge: "popular",
    duration: "Instant",
    art: "dice",
    href: routes.andarBahar,
    live: true,
  },
  {
    id: "teen-patti",
    title: "Teen Patti",
    overlayTitle: "Teen Patti",
    tagline: "Classic cards",
    badge: "trending",
    duration: "Instant",
    art: "parity",
    href: routes.teenPatti,
    live: true,
  },
  {
    id: "horse-racing",
    title: "Horse Racing",
    overlayTitle: "Horse Racing",
    tagline: "Pick your winner",
    badge: "hot",
    duration: "Instant",
    art: "crash",
    href: routes.horseRacing,
    live: true,
  },
  {
    id: "monopoly",
    title: "Monopoly",
    overlayTitle: "Monopoly",
    tagline: "Spin the board",
    badge: "trending",
    duration: "Instant",
    art: "plinko",
    href: routes.monopoly,
    live: true,
  },
];
