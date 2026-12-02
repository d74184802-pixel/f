import { api } from "./axios";
import type { AuthSession, SignupPayload, User } from "@/src/types/auth.types";
import type { RawUser } from "./auth.api";

type CooldownError = {
  success: false;
  remainingSeconds: number;
  message: string;
};

export type OtpActionResponse = {
  success: boolean;
  message: string;
  otpActionToken?: string;
};

export function isOtpCooldownError(error: unknown): error is { response: { data: CooldownError } } {
  if (typeof error !== "object" || error === null || !("response" in error)) {
    return false;
  }

  const response = (error as { response?: { data?: CooldownError; status?: number } }).response;
  return response?.status === 429 && typeof response.data?.remainingSeconds === "number";
}

export function getOtpCooldownSeconds(error: unknown): number | null {
  if (!isOtpCooldownError(error)) {
    return null;
  }

  return error.response.data.remainingSeconds;
}

function isOtpOnlyEmail(email: string): boolean {
  return email.endsWith("@otp.bigwin");
}

function normalizeUserFromRaw(raw: RawUser): User {
  const role = raw.role?.toLowerCase().replace(/-/g, "_");
  const rawEmail = raw.email ?? "";

  return {
    id: raw.id ?? "",
    publicId: typeof raw.publicId === "number" ? raw.publicId : undefined,
    name: raw.name ?? "",
    email: isOtpOnlyEmail(rawEmail) ? "" : rawEmail,
    phone: raw.phone ?? "",
    avatarUrl: raw.avatarUrl,
    kycStatus: "verified",
    role:
      role === "admin"
        ? "admin"
        : role === "agent"
          ? "agent"
          : role === "withdraw_agent"
            ? "withdraw_agent"
            : "user",
    balance: typeof raw.balance === "number" ? raw.balance : 0,
  };
}

export const sendRegistrationOtpApi = async (phone: string): Promise<void> => {
  await api.post("/api/auth/send-registration-otp", { phone });
};

export const verifyRegistrationOtpApi = async (
  payload: SignupPayload & { otp: string },
): Promise<AuthSession> => {
  const body: Record<string, string> = {
    name: payload.name,
    phone: payload.phone,
    otp: payload.otp,
  };

  if (payload.referralCode) {
    body.referralCode = payload.referralCode.trim().toUpperCase();
  }

  const response = await api.post<{
    token: string;
    user: RawUser;
    requiresAdminPasscode?: boolean;
    adminVerified?: boolean;
  }>("/api/auth/verify-registration-otp", body);

  return {
    token: response.data.token,
    user: normalizeUserFromRaw(response.data.user),
    requiresAdminPasscode: response.data.requiresAdminPasscode,
    adminVerified: response.data.adminVerified,
  };
};

export const sendLoginOtpApi = async (phone: string): Promise<void> => {
  await api.post("/api/auth/send-login-otp", { phone });
};

export const verifyLoginOtpApi = async (phone: string, otp: string): Promise<AuthSession> => {
  const response = await api.post<{
    token: string;
    user: RawUser;
    requiresAdminPasscode?: boolean;
    adminVerified?: boolean;
  }>("/api/auth/verify-login-otp", { phone, otp });

  return {
    token: response.data.token,
    user: normalizeUserFromRaw(response.data.user),
    requiresAdminPasscode: response.data.requiresAdminPasscode,
    adminVerified: response.data.adminVerified,
  };
};

export const sendForgotPasswordOtpApi = async (phone: string): Promise<void> => {
  await api.post("/api/auth/forgot-password/send-otp", { phone });
};

export const verifyForgotPasswordOtpApi = async (
  phone: string,
  otp: string,
): Promise<string> => {
  const response = await api.post<OtpActionResponse>("/api/auth/forgot-password/verify-otp", {
    phone,
    otp,
  });

  if (!response.data.otpActionToken) {
    throw new Error("OTP verification failed");
  }

  return response.data.otpActionToken;
};

export const resetPasswordApi = async (input: {
  phone: string;
  otpActionToken: string;
  newPassword: string;
}): Promise<void> => {
  await api.post("/api/auth/reset-password", input);
};

export const sendBankVerificationOtpApi = async (options?: { forceNew?: boolean }): Promise<void> => {
  await api.post("/api/auth/bank/send-otp", { forceNew: options?.forceNew === true });
};

export const verifyBankVerificationOtpApi = async (otp: string): Promise<string> => {
  const response = await api.post<OtpActionResponse>("/api/auth/bank/verify-otp", { otp });

  if (!response.data.otpActionToken) {
    throw new Error("OTP verification failed");
  }

  return response.data.otpActionToken;
};

export const saveBankDetailsApi = async (input: {
  otpActionToken: string;
  upiId: string;
  accountNumber?: string;
  ifscCode?: string;
  accountHolderName?: string;
  bankName?: string;
}): Promise<void> => {
  await api.post("/api/auth/bank/save", input);
};

export const sendChangePhoneOtpApi = async (newPhone: string): Promise<void> => {
  await api.post("/api/auth/change-phone/send-otp", { newPhone });
};

export const verifyChangePhoneOtpApi = async (
  newPhone: string,
  otp: string,
): Promise<User> => {
  const response = await api.post<{ user: RawUser }>("/api/auth/change-phone/verify-otp", {
    newPhone,
    otp,
  });

  return normalizeUserFromRaw(response.data.user);
};

export const sendWalletOtpApi = async (options?: { forceNew?: boolean }): Promise<void> => {
  await api.post("/api/wallet/send-otp", { forceNew: options?.forceNew === true });
};

export const verifyWalletOtpApi = async (otp: string): Promise<string> => {
  const response = await api.post<OtpActionResponse>("/api/wallet/verify-otp", { otp });

  if (!response.data.otpActionToken) {
    throw new Error("OTP verification failed");
  }

  return response.data.otpActionToken;
};
