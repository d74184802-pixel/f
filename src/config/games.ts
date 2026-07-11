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
    tagline: "Cash out before it flies away",
    badge: "hot",
    art: "crash",
    href: routes.aviator,
    live: true,
  },
  {
    id: "fast-parity",
    title: "Fast Parity",
    overlayTitle: "Fast Parity",
    tagline: "Pick colors, win fast",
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
    tagline: "Reveal tiles, dodge mines",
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
    tagline: "Roll and multiply wins",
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
    tagline: "Drop the ball, chase big hits",
    badge: "trending",
    art: "plinko",
    href: routes.plinko,
    live: true,
  },
  {
    id: "lucky-wheel",
    title: "Lucky Wheel",
    overlayTitle: "Lucky Wheel",
    tagline: "Spin for surprise rewards",
    badge: "popular",
    duration: "Instant",
    art: "wheel",
    href: routes.wheel,
    live: true,
  },
  {
    id: "roulette",
    title: "Roulette",
    overlayTitle: "Roulette",
    tagline: "Bet the wheel, chase 36×",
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
    tagline: "Pick a side, match the joker",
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
    tagline: "Back the stronger hand",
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
    tagline: "Back a winner up to 12×",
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
    tagline: "Spin the board for big multipliers",
    badge: "trending",
    duration: "Instant",
    art: "plinko",
    href: routes.monopoly,
    live: true,
  },
];
