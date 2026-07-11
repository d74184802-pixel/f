import { routes } from "@/src/config/routes";

/** Paths that require a logged-in user (client + static hosting). */
export const PROTECTED_PATH_PREFIXES = [
  routes.home,
  routes.game,
  routes.aviator,
  routes.bomb,
  routes.dice,
  routes.plinko,
  routes.wheel,
  routes.roulette,
  routes.andarBahar,
  routes.teenPatti,
  routes.horseRacing,
  routes.monopoly,
  routes.wallet,
  routes.withdraw,
  routes.history,
  routes.profile,
  routes.settings,
  routes.transfer,
  routes.addMoney,
  "/agent",
] as const;

export const GUEST_ONLY_PATHS = [routes.login, routes.signup] as const;

export const ADMIN_PATH_PREFIX = routes.admin;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function isGuestOnlyPath(pathname: string): boolean {
  return (GUEST_ONLY_PATHS as readonly string[]).includes(pathname);
}

export function isAdminPath(pathname: string): boolean {
  return pathname === ADMIN_PATH_PREFIX || pathname.startsWith(`${ADMIN_PATH_PREFIX}/`);
}
