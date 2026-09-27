"use client";

import {
  REFERRAL_PROMO_LEGACY_KEYS,
  REFERRAL_PROMO_NEVER_KEY,
  REFERRAL_PROMO_VISIT_KEY,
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

/** Drop old session/forever keys so a plain close never sticks. */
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

/** Already shown in this tab. Refresh keeps it; closing the tab or app clears it. */
export function isReferralPromoSeenThisVisit(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(REFERRAL_PROMO_VISIT_KEY) === "1";
  } catch {
    return false;
  }
}

export function markReferralPromoSeenThisVisit() {
  try {
    window.sessionStorage.setItem(REFERRAL_PROMO_VISIT_KEY, "1");
  } catch {
    // ignore
  }
}

/** Hidden for this tab session, or permanently if never-show was saved. */
export function shouldShowReferralPromo(): boolean {
  return !isReferralPromoNeverHidden() && !isReferralPromoSeenThisVisit();
}
