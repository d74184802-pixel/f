import { api, AUTH_REQUEST_TIMEOUT_MS } from "./axios";
import { withTransientRetry } from "@/src/lib/api/retry";
import type { AuthSession, LoginPayload, MeResponse, SignupPayload, User } from "@/src/types/auth.types";
import type { ReferralStatus } from "@/src/types/referral.types";
import { normalizeReferralStatus } from "@/src/lib/referral/normalizeReferralStatus";

type RawUser = Partial<User> & {
  walletBalance?: number;
  kyc_status?: User["kycStatus"];
  role?: string;
};

function isOtpOnlyEmail(email: string): boolean {
  return email.endsWith("@otp.bigwin");
}

function normalizeUser(raw: RawUser): User {
  const kycStatus = raw.kycStatus ?? raw.kyc_status ?? "verified";
  const role = raw.role?.toLowerCase().replace(/-/g, "_");
  const rawEmail = raw.email ?? "";

  return {
    id: raw.id ?? "",
    publicId: typeof raw.publicId === "number" ? raw.publicId : undefined,
    name: raw.name ?? "",
    email: isOtpOnlyEmail(rawEmail) ? "" : rawEmail,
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

export type { RawUser };

export const getReferralApi = async (): Promise<ReferralStatus> => {
  const response = await api.get<Partial<ReferralStatus>>("/api/auth/referral");

  if (!response.data || typeof response.data.canInviteOthers !== "boolean") {
    throw new Error("Could not load your referral details. Please try again.");
  }

  return normalizeReferralStatus(response.data);
};

type LoginResponse = {
  token: string;
  user: RawUser;
  requiresAdminPasscode?: boolean;
  adminVerified?: boolean;
};

export const loginApi = async (data: LoginPayload): Promise<AuthSession> => {
  return withTransientRetry(async () => {
    const response = await api.post<LoginResponse>("/api/auth/login", data, {
      timeout: AUTH_REQUEST_TIMEOUT_MS,
    });

    return {
      token: response.data.token,
      user: normalizeUser(response.data.user),
      requiresAdminPasscode: response.data.requiresAdminPasscode,
      adminVerified: response.data.adminVerified,
    };
  });
};

export const registerApi = async (data: SignupPayload): Promise<AuthSession> => {
  const body = {
    policyAccepted: data.policyAccepted,
    policyVersion: data.policyVersion,
    name: data.name,
    phone: data.phone,
    password: data.password,
    referralCode: data.referralCode,
  };

  return withTransientRetry(async () => {
    const response = await api.post<LoginResponse>("/api/auth/register", body, {
      timeout: AUTH_REQUEST_TIMEOUT_MS,
    });

    return {
      token: response.data.token,
      user: normalizeUser(response.data.user),
      requiresAdminPasscode: response.data.requiresAdminPasscode,
      adminVerified: response.data.adminVerified,
    };
  });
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
