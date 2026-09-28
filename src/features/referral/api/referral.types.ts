export type ReferralMine = {
  code: string;
  maxInvites: number;
  inviteCount: number;
  remainingInvites: number;
  invitesCompleted: boolean;
  bonusPerInvite: number;
  bonusBalance: number;
  sharePath: string;
  shareUrl?: string;
};

export type ReferralMineApiResponse = {
  status: "success" | "error";
  message: string;
  data: ReferralMine;
};

export type ReferralInvitee = {
  id: number;
  userId: number;
  name: string;
  phone: string;
  joinedAt: string;
  bonusAmount: number;
};

export type ReferralInviteesApiResponse = {
  status: "success" | "error";
  message: string;
  data: ReferralInvitee[];
};

export const REFERRAL_STORAGE_KEY = "ff_referral_code";
/** Permanent: never show home promo again on this device. */
export const REFERRAL_PROMO_NEVER_KEY = "ff_referral_promo_never_v3";
/** Legacy keys (incl. old once-per-visit dismiss) — cleaned up on hydrate. */
export const REFERRAL_PROMO_LEGACY_KEYS = [
  "ff_referral_banner_dismissed",
  "ff_referral_promo_session",
  "ff_referral_promo_never",
  "ff_referral_promo_session_v2",
  "ff_referral_promo_never_v2",
  "ff_referral_promo_visit",
] as const;
