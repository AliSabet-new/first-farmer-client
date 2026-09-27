"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { formatCurrency } from "@/lib/format-currency";

import type {
  ReferralInvitee,
  ReferralInviteesApiResponse,
  ReferralMine,
  ReferralMineApiResponse,
} from "@/features/referral/api/referral.types";
import { REFERRAL_STORAGE_KEY } from "@/features/referral/api/referral.types";

export const referralKeys = {
  all: ["referral"] as const,
  mine: () => ["referral", "mine"] as const,
  invitees: () => ["referral", "invitees"] as const,
};

export const useReferralMine = (enabled = true) => {
  const isAuthenticated = useIsAuthenticated();
  return useQuery({
    queryKey: referralKeys.mine(),
    queryFn: async () => {
      const response = await api.get<ReferralMineApiResponse>("/referral/mine");
      return response.data as ReferralMine;
    },
    enabled: enabled && isAuthenticated,
    staleTime: 60_000,
    retry: 2,
  });
};

/** Users who registered with the current account's invite code. */
export const useReferralInvitees = (enabled = true) => {
  const isAuthenticated = useIsAuthenticated();
  return useQuery({
    queryKey: referralKeys.invitees(),
    queryFn: async () => {
      const response = await api.get<ReferralInviteesApiResponse>("/referral/invitees");
      return (response.data ?? []) as ReferralInvitee[];
    },
    enabled: enabled && isAuthenticated,
    staleTime: 30_000,
  });
};

/** Ensures invite phone is not already registered before opening SMS. */
export const useCheckInvitePhone = () =>
  useMutation({
    mutationFn: async (phone: string) => {
      const response = await api.post<
        { status: string; message: string; data: { ok: true; phone: string } },
        { phone: string }
      >("/referral/check-invite-phone", { body: { phone } });
      return response.data;
    },
  });

/** Prefill text for the phone's native SMS composer. */
export function buildInviteSmsBody(input: {
  code: string;
  shareUrl: string;
  bonusPerInvite: number;
}) {
  return [
    "سلام! بیا تو اول کشاورز ثبت‌نام کن 🌱",
    `با ثبت‌نام، تو و دوستت هر کدام ${formatCurrency(input.bonusPerInvite)} تومان اعتبار تبلیغات هدیه می‌گیرید.`,
    "",
    `لینک دعوت:`,
    input.shareUrl,
    "",
    `کد دعوت: ${input.code}`,
    "(اگر لینک باز نشد، همین کد را موقع ورود وارد کن)",
  ].join("\n");
}

/**
 * Opens the device SMS / Messages app with a prefilled body.
 * Pass no phone → user picks contact(s) in the native app (best for PWA/TWA).
 */
export function openNativeSms(body: string, phone?: string | null) {
  if (typeof window === "undefined") return;
  const digits = phone ? phone.replace(/\D/g, "") : "";
  const encoded = encodeURIComponent(body);
  const isApple = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  // Empty recipient: Messages opens and user chooses contacts.
  const href = digits
    ? isApple
      ? `sms:${digits}&body=${encoded}`
      : `sms:${digits}?body=${encoded}`
    : isApple
      ? `sms:&body=${encoded}`
      : `sms:?body=${encoded}`;
  window.location.href = href;
}

export function storeReferralCode(raw: string) {
  if (typeof window === "undefined") return;
  const code = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!code || !/^[A-Z0-9]{4,16}$/.test(code)) return;
  try {
    window.localStorage.setItem(REFERRAL_STORAGE_KEY, code);
  } catch {
    // ignore
  }
}

export function captureReferralFromSearch(search: string | URLSearchParams) {
  if (typeof window === "undefined") return;
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const raw = params.get("ref")?.trim().toUpperCase() ?? "";
  if (!raw) return;
  storeReferralCode(raw);
}

export function peekStoredReferralCode(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(REFERRAL_STORAGE_KEY)?.trim().toUpperCase() ?? "";
    return raw && /^[A-Z0-9]{4,16}$/.test(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function clearStoredReferralCode() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
  } catch {
    // ignore
  }
}
