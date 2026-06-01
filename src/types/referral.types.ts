export interface ReferralUserSummary {
  id: string;
  name: string;
  referralCode: string;
}

export interface ReferralActivationRequirements {
  minBalance: number;
  minBetAmount: number;
  currentBalance: number;
  hasQualifyingBet: boolean;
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
  canInviteOthers: boolean;
  invitedCount: number;
  referredBy: ReferralUserSummary | null;
  activationRequirements: ReferralActivationRequirements;
  commissionPlan: ReferralCommissionPlan;
  earnings: ReferralEarnings;
}
