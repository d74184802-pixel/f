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
    title: "Crash",
    overlayTitle: "Crash",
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
];
