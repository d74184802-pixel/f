import { AxiosError, isAxiosError } from "axios";

const GENERIC_MESSAGE = "Something went wrong. Please try again.";

const STATUS_MESSAGES: Record<number, string> = {
  400: "Invalid request. Please check your input.",
  401: "Session expired. Please sign in again.",
  403: "You do not have permission for this action.",
  404: "The requested resource was not found.",
  409: "This action could not be completed. Please try again.",
  422: "Invalid data. Please check your input.",
  429: "Too many requests. Please wait and try again.",
  500: GENERIC_MESSAGE,
  502: "Service is temporarily unavailable.",
  503: "Service is temporarily unavailable.",
};

export type OtpCooldownInfo = {
  message: string;
  remainingSeconds: number;
};

function isSafeUserMessage(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }

  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 200) {
    return false;
  }

  const lowered = trimmed.toLowerCase();
  if (
    lowered.includes("prisma") ||
    lowered.includes("stack") ||
    lowered.includes("sql") ||
    lowered.includes("exception") ||
    lowered.includes("jwt_secret")
  ) {
    return false;
  }

  return true;
}

export function getOtpCooldownFromError(error: unknown): OtpCooldownInfo | null {
  if (!isAxiosError(error) || error.response?.status !== 429) {
    return null;
  }

  const payload = error.response.data as {
    message?: unknown;
    remainingSeconds?: unknown;
    success?: unknown;
  };

  if (typeof payload?.remainingSeconds !== "number" || payload.remainingSeconds < 0) {
    return null;
  }

  const message = isSafeUserMessage(payload.message)
    ? payload.message.trim()
    : "Please wait before requesting another OTP.";

  return {
    message,
    remainingSeconds: Math.ceil(payload.remainingSeconds),
  };
}

export function getSafeApiErrorMessage(error: unknown): string {
  const cooldown = getOtpCooldownFromError(error);
  if (cooldown) {
    return `${cooldown.message} (${cooldown.remainingSeconds}s remaining)`;
  }

  if (isAxiosError(error)) {
    const status = error.response?.status;
    const payload = error.response?.data as { message?: unknown } | undefined;
    const serverMessage = payload?.message;

    if (isSafeUserMessage(serverMessage)) {
      return serverMessage.trim();
    }

    if (status && STATUS_MESSAGES[status]) {
      return STATUS_MESSAGES[status];
    }

    if (error.code === "ECONNABORTED") {
      return "Request timed out. Please try again.";
    }

    if (!error.response) {
      return "Network error. Check your connection and try again.";
    }

    return GENERIC_MESSAGE;
  }

  if (error instanceof Error && isSafeUserMessage(error.message)) {
    return error.message.trim();
  }

  return GENERIC_MESSAGE;
}

export function isUnauthorizedError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 401;
}

export type { AxiosError };
