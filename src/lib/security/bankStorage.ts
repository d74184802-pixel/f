const BANK_DETAILS_SESSION_KEY = "Fastwin-bank-details-session";

export interface SavedBankDetails {
  accountNumber?: string;
  ifsc?: string;
  upiId?: string;
}

export function loadBankDetailsFromSession(): SavedBankDetails {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.sessionStorage.getItem(BANK_DETAILS_SESSION_KEY);
    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw) as SavedBankDetails;
    return {
      accountNumber: parsed.accountNumber ?? "",
      ifsc: parsed.ifsc?.toUpperCase() ?? "",
      upiId: parsed.upiId ?? "",
    };
  } catch {
    window.sessionStorage.removeItem(BANK_DETAILS_SESSION_KEY);
    return {};
  }
}

export function saveBankDetailsToSession(details: SavedBankDetails): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(
    BANK_DETAILS_SESSION_KEY,
    JSON.stringify(details),
  );
}

export function clearBankDetailsFromSession(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(BANK_DETAILS_SESSION_KEY);
}
