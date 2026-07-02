export interface ReferralUserSummary {
  id: string;
  name: string;
  referralCode: string;
}

export interface ReferralSignupPlan {
  signupBonus: number;
  description: string;
}

export interface ReferralReferrerPlan {
  referrerBonus: number;
  description: string;
}

export interface ReferralCommissionLevel {
  level: number;
  feeSharePercent: number;
  description: string;
}

export interface ReferralCommissionPlan {
  platformFeePercent: number;
  levels: ReferralCommissionLevel[];
}

export interface ReferralEarningsByLevel {
  level1: number;
  level2: number;
  level3: number;
}

export interface ReferralEarnings {
  totalEarned: number;
  commissionCount: number;
  earningsByLevel: ReferralEarningsByLevel;
  countsByLevel: ReferralEarningsByLevel;
}

export interface ReferralStatus {
  referralCode: string;
  referralCodeActive: boolean;
  invitedCount: number;
  /** Users who registered with this referral code */
  referredUserCount: number;
  referredBy: ReferralUserSummary | null;
  canInviteOthers: boolean;
  signupBonus: number;
  signupPlan: ReferralSignupPlan;
  receivedSignupBonus: number;
  referrerBonus: number;
  referrerPlan: ReferralReferrerPlan;
  commissionPlan: ReferralCommissionPlan;
  earnings: ReferralEarnings;
}
