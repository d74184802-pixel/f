import { routes } from "@/src/config/routes";

function getAppOrigin(): string {
  const configuredOrigin = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (configuredOrigin) {
    return configuredOrigin;
  }

  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  return "";
}

export function buildReferralSignupLink(code: string): string {
  return `${getAppOrigin()}${routes.signup}?ref=${encodeURIComponent(code)}`;
}

export async function copyReferralSignupLink(code: string): Promise<string> {
  const inviteLink = buildReferralSignupLink(code);
  await navigator.clipboard.writeText(inviteLink);
  return inviteLink;
}
