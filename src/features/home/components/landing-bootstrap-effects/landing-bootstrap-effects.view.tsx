"use client";

import { useEffect } from "react";

import { captureReferralFromSearch } from "@/features/referral/api/use-referral.api";
import { captureAppShellHint } from "@/lib/app-shell";

/** Tiny client island — referral + app-shell capture without a fat landing boundary. */
export const LandingBootstrapEffects = () => {
  useEffect(() => {
    captureAppShellHint();
    captureReferralFromSearch(window.location.search);
  }, []);

  return null;
};
