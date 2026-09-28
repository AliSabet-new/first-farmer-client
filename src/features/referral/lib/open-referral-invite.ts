"use client";

import {
  REFERRAL_PROMO_LEGACY_KEYS,
  REFERRAL_PROMO_NEVER_KEY,
} from "@/features/referral/api/referral.types";

export function isReferralPromoNeverHidden(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(REFERRAL_PROMO_NEVER_KEY) === "1";
  } catch {
    return false;
  }
}

/** Permanently hide the home promo modal on this device. */
export function dismissReferralPromoForever() {
  try {
    window.localStorage.setItem(REFERRAL_PROMO_NEVER_KEY, "1");
  } catch {
    // ignore
  }
}

/** Drop old dismiss keys so only the current permanent choice remains. */
export function clearLegacyReferralPromoDismiss() {
  try {
    for (const key of REFERRAL_PROMO_LEGACY_KEYS) {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
}

/** Hidden for good on this device after the offer is closed. */
export function shouldShowReferralPromo(): boolean {
  return !isReferralPromoNeverHidden();
}
