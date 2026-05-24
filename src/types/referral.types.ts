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

export interface ReferralStatus {
  referralCode: string;
  referralCodeActive: boolean;
  canInviteOthers: boolean;
  invitedCount: number;
  referredBy: ReferralUserSummary | null;
  activationRequirements: ReferralActivationRequirements;
}
