import { api } from "./axios";
import type { AuthSession, MeResponse, SignupPayload, User } from "@/src/types/auth.types";
import type { ReferralStatus } from "@/src/types/referral.types";

type RawUser = Partial<User> & {
  walletBalance?: number;
  kyc_status?: User["kycStatus"];
  role?: string;
};

function normalizeUser(raw: RawUser): User {
  const kycStatus = raw.kycStatus ?? raw.kyc_status ?? "verified";
  const role = raw.role?.toLowerCase().replace(/-/g, "_");

  return {
    id: raw.id ?? "",
    name: raw.name ?? "",
    email: raw.email ?? "",
    phone: raw.phone ?? "",
    avatarUrl: raw.avatarUrl,
    kycStatus: kycStatus === "pending" || kycStatus === "required" ? kycStatus : "verified",
    role:
      role === "admin"
        ? "admin"
        : role === "agent"
          ? "agent"
          : role === "withdraw_agent"
            ? "withdraw_agent"
            : "user",
    balance: typeof raw.balance === "number" ? raw.balance : typeof raw.walletBalance === "number" ? raw.walletBalance : 0,
  };
}

export const registerApi = async (data: SignupPayload): Promise<AuthSession> => {
  const body: Record<string, string> = {
    name: data.name,
    email: data.email,
    phone: data.phone,
    password: data.password,
  };

  if (data.referralCode) {
    body.referralCode = data.referralCode.trim().toUpperCase();
  }

  const response = await api.post<{ token?: string; user?: RawUser } & RawUser>("/api/auth/register", body);
  const payload = response.data;

  if (payload.token && payload.user) {
    return {
      token: payload.token,
      user: normalizeUser(payload.user),
    };
  }

  return loginApi({ phone: data.phone, password: data.password });
};

export const getReferralApi = async (): Promise<ReferralStatus> => {
  const response = await api.get<ReferralStatus>("/api/auth/referral");

  return response.data;
};

type LoginResponse = {
  token: string;
  user: RawUser;
  requiresAdminPasscode?: boolean;
  adminVerified?: boolean;
};

export const loginApi = async (data: {
  phone: string;
  password: string;
}): Promise<AuthSession> => {
  const response = await api.post<LoginResponse>("/api/auth/login", data);

  return {
    token: response.data.token,
    user: normalizeUser(response.data.user),
    requiresAdminPasscode: response.data.requiresAdminPasscode,
    adminVerified: response.data.adminVerified,
  };
};

export const verifyAdminPasscodeApi = async (passcode: string): Promise<AuthSession & { message: string }> => {
  const response = await api.post<{
    message: string;
    token: string;
    adminVerified: boolean;
    user: RawUser;
  }>("/api/auth/admin/verify-passcode", { passcode });

  return {
    message: response.data.message,
    token: response.data.token,
    user: normalizeUser(response.data.user),
    adminVerified: response.data.adminVerified,
    requiresAdminPasscode: false,
  };
};

export const logoutApi = async (): Promise<void> => {
  await api.post<{ message: string }>("/api/auth/logout");
};

export const getMeApi = async (): Promise<MeResponse> => {
  const response = await api.get<
    (RawUser & { adminVerified?: boolean; requiresAdminPasscode?: boolean }) | { user: RawUser }
  >("/api/auth/me");
  const data = response.data;
  const raw =
    data && typeof data === "object" && "user" in data && data.user
      ? data.user
      : (data as RawUser & { adminVerified?: boolean; requiresAdminPasscode?: boolean });

  const envelope =
    data && typeof data === "object" && "user" in data
      ? (data as { adminVerified?: boolean; requiresAdminPasscode?: boolean })
      : (data as { adminVerified?: boolean; requiresAdminPasscode?: boolean });

  return {
    user: normalizeUser(raw),
    adminVerified: envelope.adminVerified,
    requiresAdminPasscode: envelope.requiresAdminPasscode,
  };
};
