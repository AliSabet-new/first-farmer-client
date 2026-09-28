"use client";

import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";

import {
  captureReferralFromSearch,
  useReferralMine,
} from "@/features/referral/api/use-referral.api";
import {
  clearLegacyReferralPromoDismiss,
  dismissReferralPromoForever,
  markReferralPromoSeenThisVisit,
  shouldShowReferralPromo,
} from "@/features/referral/lib/open-referral-invite";

const OPEN_DELAY_MS = 650;
const fa = (value: number) => value.toLocaleString("fa-IR");

/**
 * Short home teaser for everyone. Opens once per browser tab.
 * The invite page itself stays protected and sends guests to sign-in.
 */
export const ReferralInviteBanner = () => {
  const isAuthenticated = useIsAuthenticated();
  const { data, isLoading } = useReferralMine(isAuthenticated);
  const [open, setOpen] = useState(false);
  const [eligible, setEligible] = useState(false);

  useEffect(() => {
    captureReferralFromSearch(window.location.search);
    clearLegacyReferralPromoDismiss();
    setEligible(shouldShowReferralPromo());
  }, []);

  useEffect(() => {
    if (!eligible) return;
    if (isAuthenticated && isLoading) return;
    if (data?.invitesCompleted) return;

    const timer = window.setTimeout(() => {
      markReferralPromoSeenThisVisit();
      setOpen(true);
    }, OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [eligible, isAuthenticated, isLoading, data]);

  const closeForVisit = () => {
    setEligible(false);
    setOpen(false);
  };

  const goInvite = () => {
    closeForVisit();
    navigateToProtectedRoute("/profile/invite");
  };

  const neverAgain = () => {
    dismissReferralPromoForever();
    closeForVisit();
  };

  if (data?.invitesCompleted) return null;
  if (isAuthenticated && isLoading) return null;
  if (!open) return null;

  const bonus = data?.bonusPerInvite ?? 50_000;
  const giftCap = (data?.maxInvites ?? 5) * bonus;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setOpen(true);
          return;
        }
        closeForVisit();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[92dvh] max-w-[420px] gap-0 overflow-y-auto rounded-[32px] border border-emerald-100 bg-white p-5 shadow-[0_20px_40px_-15px_rgba(16,50,28,0.25)] sm:max-w-[420px]"
        dir="rtl"
      >
        <button
          type="button"
          aria-label="بستن پنجره"
          onClick={closeForVisit}
          className="absolute left-4 top-4 z-20 flex size-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800"
        >
          <svg
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <path
              d="M6 18L18 6M6 6l12 12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="relative flex items-center justify-center pb-2 pt-3">
          <span className="absolute right-10 top-2 size-3 animate-pulse rounded-full bg-amber-400" />
          <span className="absolute left-12 top-8 size-2 rounded-full bg-rose-400" />
          <span className="absolute bottom-3 right-8 size-2.5 rounded-full bg-emerald-400" />
          <span className="absolute right-1/3 top-0 text-sm text-amber-400">
            ✦
          </span>
          <span className="absolute left-1/3 top-6 text-xs text-emerald-400">
            ✦
          </span>

          <div className="relative flex items-center justify-center gap-3">
            <div className="flex size-12 -rotate-6 items-center justify-center rounded-2xl border border-amber-200 bg-amber-100 text-xl shadow-sm">
              👍
            </div>
            <div className="relative flex flex-col items-center">
              {/* <span className="absolute -top-3.5 z-10 whitespace-nowrap rounded-full bg-rose-500 px-3 py-0.5 text-[11px] font-bold text-white shadow-sm">
                هدیه دوطرفه
              </span> */}
              <div className="flex size-24 flex-col items-center justify-center rounded-3xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50 to-emerald-100/90 pt-2 shadow-inner">
                <svg
                  className="size-12 drop-shadow-md"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden
                >
                  <rect
                    x="8"
                    y="24"
                    width="48"
                    height="34"
                    rx="7"
                    fill="#059669"
                  />
                  <rect x="27" y="24" width="10" height="34" fill="#FBBF24" />
                  <rect
                    x="5"
                    y="16"
                    width="54"
                    height="12"
                    rx="4"
                    fill="#10B981"
                  />
                  <rect x="27" y="16" width="10" height="12" fill="#FBBF24" />
                  <path
                    d="M24 16C24 10 17 8 17 12C17 16 27 16 27 16Z"
                    fill="#F59E0B"
                  />
                  <path
                    d="M40 16C40 10 47 8 47 12C47 16 37 16 37 16Z"
                    fill="#F59E0B"
                  />
                  <circle cx="32" cy="16" r="3.5" fill="#D97706" />
                </svg>
                {/* <span className="mt-1 rounded-md border border-amber-300 bg-amber-100/90 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-800">
                  ٪۱۰۰ رایگان
                </span> */}
              </div>
            </div>
            <div className="flex size-12 rotate-6 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-100 text-xl shadow-sm">
              🤝
            </div>
          </div>
        </div>

        <DialogHeader className="mb-4 mt-2.5 space-y-0 text-center sm:text-center">
          <div className="mx-auto mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3 py-1">
            <span className="size-2 animate-pulse rounded-full bg-amber-400" />
            <span className="text-[11px] font-extrabold text-amber-800">
              فرصت ویژه کاربران اول کشاورز
            </span>
          </div>
          <DialogTitle className="text-center text-xl font-black leading-snug tracking-tight text-neutral-900">
            با دعوت از دوستان، هدیه بگیرید!
          </DialogTitle>
          <DialogDescription className="mx-auto mt-2 max-w-xs text-center text-xs font-normal leading-relaxed text-neutral-600">
            دوستان کشاورز و فعالان این حوزه را به اپلیکیشن اول کشاورز دعوت کنید
            و با اعتبار هدیه، آگهی و محصولاتتان را رایگان ارتقا دهید.
          </DialogDescription>
        </DialogHeader>

        <div className="mb-3.5 rounded-2xl border border-[#CDEEDF] bg-[#F0FBF6] p-3.5 text-center">
          <p className="mb-1 flex items-center justify-center gap-1.5 text-base font-bold text-emerald-800">
            <span aria-hidden>🎁</span>
            <span>تا {fa(giftCap)} تومان مجموع اعتبار هدیه</span>
          </p>
          <p className="my-1.5 flex items-center justify-center gap-1.5">
            {/* <span className="text-3xl font-black tracking-tight text-emerald-700">
              {fa(bonus * 2)}
            </span>
            <span className="text-xs font-extrabold text-emerald-800">
              تومان به ازای هر دوست
            </span> */}
          </p>
          <div className="mt-2 flex items-center justify-center gap-2 border-t border-[#CDEEDF] pt-2">
            {/* <span className="rounded-xl border border-[#C3EAD7] bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800">
              سهم شما: {fa(bonus)} ت
            </span>
            <span className="text-xs font-extrabold text-emerald-500">+</span>
            <span className="rounded-xl border border-[#C3EAD7] bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800">
              سهم دوست: {fa(bonus)} ت
            </span> */}
          </div>
        </div>

        <button
          type="button"
          onClick={goInvite}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-extrabold text-white shadow-[0_10px_25px_-5px_rgba(22,163,74,0.45)] transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          <span>ورود به بخش دعوت از دوستان</span>
          <svg
            className="size-5 rotate-180"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <path
              d="M5 12h14M12 5l7 7-7 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          onClick={closeForVisit}
          className="mt-3 w-full py-1 text-center text-xs font-medium text-neutral-400 transition-colors hover:text-neutral-600"
        >
          بعداً یادآوری کن
        </button>
        <button
          type="button"
          onClick={neverAgain}
          className="w-full pb-0.5 text-center text-[11px] text-neutral-400 transition hover:text-neutral-600 hover:underline"
        >
          دیگر این پیشنهاد را نشان نده
        </button>
      </DialogContent>
    </Dialog>
  );
};
