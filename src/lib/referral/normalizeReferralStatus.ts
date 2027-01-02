import type { ReferralStatus } from "@/src/types/referral.types";

const DEFAULT_COMMISSION_PLAN: ReferralStatus["commissionPlan"] = {
  platformFeePercent: 10,
  levels: [
    { level: 1, feeSharePercent: 30, description: "Direct referrals" },
    { level: 2, feeSharePercent: 20, description: "Second-level referrals" },
    { level: 3, feeSharePercent: 10, description: "Third-level referrals" },
  ],
};

const DEFAULT_EARNINGS: ReferralStatus["earnings"] = {
  totalEarned: 0,
  commissionCount: 0,
  earningsByLevel: { level1: 0, level2: 0, level3: 0 },
  countsByLevel: { level1: 0, level2: 0, level3: 0 },
};

export function normalizeReferralStatus(raw: Partial<ReferralStatus>): ReferralStatus {
  const signupBonus = typeof raw.signupBonus === "number" ? raw.signupBonus : 20;
  const referrerBonus = typeof raw.referrerBonus === "number" ? raw.referrerBonus : 150;

  return {
    referralCode: raw.referralCode ?? "",
    referralCodeActive: raw.referralCodeActive ?? false,
    invitedCount: raw.invitedCount ?? 0,
    referredUserCount: raw.referredUserCount ?? raw.invitedCount ?? 0,
    referredBy: raw.referredBy ?? null,
    canInviteOthers: raw.canInviteOthers ?? false,
    signupBonus,
    signupPlan: raw.signupPlan ?? {
      signupBonus,
      description: `New users receive ₹${signupBonus} when they sign up with a referral code.`,
    },
    receivedSignupBonus: raw.receivedSignupBonus ?? 0,
    referrerBonus,
    referrerPlan: raw.referrerPlan ?? {
      referrerBonus,
      description: `You receive ₹${referrerBonus} when someone registers with your referral code and completes their first confirmed deposit.`,
    },
    commissionPlan: raw.commissionPlan ?? DEFAULT_COMMISSION_PLAN,
    earnings: raw.earnings ?? DEFAULT_EARNINGS,
  };
}
