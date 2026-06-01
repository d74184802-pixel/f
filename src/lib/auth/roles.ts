import type { UserRole } from "@/src/types/auth.types";

export function isAdminRole(role: UserRole | null | undefined): boolean {
  return role === "admin";
}

export function isWithdrawAgentRole(role: UserRole | null | undefined): boolean {
  return role === "withdraw_agent";
}

export function canAccessAdminRoutes(role: UserRole | null | undefined, isAdminVerified: boolean): boolean {
  return isAdminRole(role) && isAdminVerified;
}

export function isPlayerRole(role: UserRole | null | undefined): boolean {
  return role === "user";
}

