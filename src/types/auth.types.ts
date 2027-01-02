export type UserRole = "user" | "admin" | "agent" | "withdraw_agent";

export interface User {
  id: string;
  publicId?: number;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  kycStatus: "verified" | "pending" | "required";
  role: UserRole;
  balance: number;
}

export interface LoginPayload {
  phone: string;
  password: string;
}

export interface SignupPayload {
  policyAccepted: boolean;
  policyVersion: string;
  name: string;
  phone: string;
  password: string;
  referralCode: string;
}

export interface AuthSession {
  token: string;
  user: User;
  /** Present when an ADMIN logs in before passcode verification */
  requiresAdminPasscode?: boolean;
  adminVerified?: boolean;
}

export interface MeResponse {
  user: User;
  adminVerified?: boolean;
  requiresAdminPasscode?: boolean;
}
