"use client";

import {
  REFERRAL_PROMO_LEGACY_KEYS,
  REFERRAL_PROMO_NEVER_KEY,
} from "@/features/referral/api/referral.types";

/** Open the shared referral invite dialog (promo modal + hamburger menu). */
export function openReferralInvite() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("referral:open-invite"));
}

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

/** Only «never show again» hides permanently. A normal close shows it next visit. */
export function shouldShowReferralPromo(): boolean {
  return !isReferralPromoNeverHidden();
}
