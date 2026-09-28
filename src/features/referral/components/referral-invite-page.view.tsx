"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { normalizeIranPhone, sanitizePhoneInput } from "@/lib/phone";
import { cn } from "@/lib/utils";

import {
  buildInviteSmsBody,
  openNativeSms,
  useCheckInvitePhone,
  useReferralInvitees,
  useReferralMine,
} from "@/features/referral/api/use-referral.api";

const fa = (value: number) => value.toLocaleString("fa-IR");

const GiftMark = () => (
  <svg
    className="size-16 drop-shadow-md"
    viewBox="0 0 72 72"
    fill="none"
    aria-hidden
  >
    <defs>
      <linearGradient
        id="inviteGiftBox"
        x1="12"
        y1="30"
        x2="60"
        y2="66"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#047857" />
      </linearGradient>
      <linearGradient
        id="inviteGiftLid"
        x1="8"
        y1="20"
        x2="64"
        y2="32"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#34d399" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
      <linearGradient
        id="inviteGoldRibbon"
        x1="0"
        y1="0"
        x2="72"
        y2="72"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <rect
      x="13"
      y="29"
      width="46"
      height="35"
      rx="8"
      fill="url(#inviteGiftBox)"
    />
    <rect
      x="8"
      y="19"
      width="56"
      height="13"
      rx="6"
      fill="url(#inviteGiftLid)"
    />
    <rect
      x="30.5"
      y="29"
      width="11"
      height="35"
      fill="url(#inviteGoldRibbon)"
    />
    <rect
      x="30.5"
      y="19"
      width="11"
      height="13"
      fill="url(#inviteGoldRibbon)"
    />
    <path
      d="M36 20C32 10 20 8 20.5 14C21 19 32 19 36 20Z"
      fill="url(#inviteGoldRibbon)"
    />
    <path
      d="M36 20C40 10 52 8 51.5 14C51 19 40 19 36 20Z"
      fill="url(#inviteGoldRibbon)"
    />
    <circle cx="36" cy="20" r="3.5" fill="#fef08a" />
    <path
      d="M16 23L56 23"
      stroke="rgba(255,255,255,0.45)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle cx="55" cy="14" r="1.8" fill="#fde047" />
    <path
      d="M59 28L60.5 32L64.5 33.5L60.5 35L59 39L57.5 35L53.5 33.5L57.5 32Z"
      fill="#fef08a"
      opacity="0.9"
    />
    <path
      d="M12 40L13.2 42.5L15.7 43.7L13.2 44.9L12 47.4L10.8 44.9L8.3 43.7L10.8 42.5Z"
      fill="#fde047"
      opacity="0.85"
    />
  </svg>
);

export const ReferralInvitePageView = () => {
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();
  const { data, isLoading, isError } = useReferralMine();
  const searchParams = useSearchParams();
  const [copied, setCopied] = useState(false);
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [ignoreFriendsQuery, setIgnoreFriendsQuery] = useState(false);
  const [invitePhone, setInvitePhone] = useState("");
  const [showPhoneField, setShowPhoneField] = useState(false);
  const showFriends =
    friendsOpen || (!ignoreFriendsQuery && searchParams.get("friends") === "1");
  const inviteesQuery = useReferralInvitees(showFriends);
  const checkInvitePhone = useCheckInvitePhone();

  useEffect(() => {
    if (isAuthenticated) return;
    window.location.replace(withReturnQuery("/auth/signin", "/profile/invite"));
  }, [isAuthenticated]);

  const bonus = data?.bonusPerInvite ?? 50_000;
  const inviteCount = data?.inviteCount ?? 0;
  const maxInvites = data?.maxInvites ?? 5;
  const remaining = data?.remainingInvites ?? maxInvites;
  const bothSides = bonus * 2;
  const giftCap = maxInvites * bonus;

  const shareUrl = useMemo(() => {
    if (!data) return "";
    if (data.shareUrl) return data.shareUrl;
    if (!data.sharePath || typeof window === "undefined") return "";
    return `${window.location.origin}${data.sharePath}`;
  }, [data]);

  const inviteSmsBody = useMemo(() => {
    if (!data?.code || !shareUrl) return "";
    return buildInviteSmsBody({
      code: data.code,
      shareUrl,
      bonusPerInvite: data.bonusPerInvite,
    });
  }, [data, shareUrl]);

  const invitePhoneNormalized = normalizeIranPhone(invitePhone);
  const invitePhoneValid = /^09\d{9}$/.test(invitePhoneNormalized);

  const copyCode = async () => {
    if (!data?.code) return;
    try {
      await navigator.clipboard.writeText(data.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("کپی نشد — کد را دستی کپی کنید");
    }
  };

  const openSmsPickContact = () => {
    if (!data?.code || !inviteSmsBody) {
      toast.error("کد دعوت هنوز آماده نیست");
      return;
    }
    if (data.invitesCompleted) {
      toast.error("سقف دعوت‌های شما تکمیل شده است");
      return;
    }
    openNativeSms(inviteSmsBody);
  };

  const openSmsToPhone = async () => {
    if (!data?.code || !inviteSmsBody) {
      toast.error("کد دعوت هنوز آماده نیست");
      return;
    }
    if (!invitePhoneValid) {
      toast.error("شماره موبایل معتبر وارد کنید");
      return;
    }
    if (data.invitesCompleted) {
      toast.error("سقف دعوت‌های شما تکمیل شده است");
      return;
    }
    try {
      await checkInvitePhone.mutateAsync(invitePhoneNormalized);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "این شماره قبلاً ثبت شده است",
      );
      return;
    }
    openNativeSms(inviteSmsBody, invitePhoneNormalized);
  };

  const shareInvite = async () => {
    if (!data?.code || !inviteSmsBody) {
      toast.error("کد دعوت هنوز آماده نیست");
      return;
    }
    if (data.invitesCompleted) {
      toast.error("سقف دعوت‌های شما تکمیل شده است");
      return;
    }
    try {
      if (navigator.share) {
        await navigator.share({
          title: "اول کشاورز",
          text: inviteSmsBody,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(inviteSmsBody);
      toast.success("لینک دعوت کپی شد");
    } catch {
      // cancelled
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div
      className="flex min-h-dvh justify-center bg-[#f4faf6] text-slate-800"
      dir="rtl"
    >
      <style>{`
        @keyframes invite-float {
          0% { transform: translateY(0) rotate(0deg); }
          100% { transform: translateY(-8px) rotate(12deg); }
        }
        @keyframes invite-pulse {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.04); opacity: 1; }
        }
        .invite-float { animation: invite-float 3s ease-in-out infinite alternate; }
        .invite-pulse { animation: invite-pulse 2.5s infinite; }
        .invite-canvas {
          background-color: #f4faf6;
          background-image:
            radial-gradient(90% 42% at 88% -8%, rgba(207, 240, 219, 0.95) 0%, rgba(252, 252, 252, 0) 62%),
            radial-gradient(70% 36% at 0% 22%, rgba(207, 240, 219, 0.72) 0%, rgba(244, 250, 246, 0) 68%),
            linear-gradient(168deg, #fcfcfc 0%, #fcfcfc 16%, #e7f6ee 34%, #cff0db 52%, #e9f8f0 74%, #f4faf6 100%);
        }
      `}</style>

      <main className="invite-canvas relative flex w-full max-w-105 flex-col overflow-x-hidden border border-emerald-900/10 pb-4 shadow-2xl">
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-[#cff0db]/80 blur-3xl" />
        <div className="pointer-events-none absolute -left-16 top-40 size-56 rounded-full bg-white/70 blur-3xl" />

        <header className="relative z-10 flex items-center justify-between px-4 pb-1 pt-4 text-emerald-950">
          <button
            type="button"
            aria-label="بازگشت"
            onClick={() => router.back()}
            className="flex size-10 items-center justify-center rounded-full border border-emerald-100 bg-white/80 text-emerald-900 shadow-sm backdrop-blur-md transition hover:bg-white active:scale-95"
          >
            <svg
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path
                d="M9 5l7 7-7 7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <h1 className="flex items-center gap-1.5 text-lg font-bold tracking-tight">
            دعوت از دوستان
          </h1>
          <button
            type="button"
            aria-label="راهنما"
            onClick={() =>
              document
                .getElementById("invite-rules")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="flex size-10 items-center justify-center rounded-full border border-emerald-100 bg-white/80 text-emerald-900 shadow-sm backdrop-blur-md transition hover:bg-white active:scale-95"
          >
            <svg
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
            >
              <path
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </header>

        <section className="relative z-10 flex flex-col items-center px-5 pt-1 text-center">
          <div className="relative mb-0 flex h-28 w-52 items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-emerald-400/20 blur-2xl" />
            <div
              className="invite-float absolute left-0 top-6"
              style={{ animationDelay: "0.2s" }}
            >
              <div className="relative flex size-11 -rotate-12 items-center justify-center rounded-xl border border-amber-100 bg-gradient-to-tr from-amber-400 to-amber-200 shadow-lg">
                <span className="text-xl drop-shadow">👍</span>
                <span className="absolute -right-2 -top-2 text-base">⭐</span>
              </div>
            </div>
            <div
              className="invite-float absolute right-0 top-5"
              style={{ animationDelay: "0.7s" }}
            >
              <div className="relative flex size-11 rotate-12 items-center justify-center rounded-xl border border-emerald-100 bg-gradient-to-tr from-emerald-500 to-emerald-300 shadow-lg">
                <span className="text-xl drop-shadow">🤝</span>
                <span className="absolute -bottom-1 -left-1 text-sm">✨</span>
              </div>
            </div>
            <div className="invite-pulse relative z-20 flex flex-col items-center">
              <div className="relative flex size-20 flex-col items-center justify-center rounded-2xl border-2 border-white/80 bg-gradient-to-b from-white via-emerald-50 to-emerald-100 p-1.5 shadow-xl">
                <span className="absolute -top-2.5 rounded-full border border-white bg-gradient-to-r from-red-500 to-rose-600 px-2.5 py-0.5 text-[10px] font-black text-white shadow-md">
                  هدیه دوطرفه
                </span>
                <span className="scale-[0.62]">
                  <GiftMark />
                </span>
              </div>
            </div>
            <div className="absolute left-12 top-2 size-3 rounded-full bg-amber-300 shadow" />
            <div className="absolute bottom-5 left-16 size-2 rounded-full bg-rose-400" />
            <div className="absolute right-14 top-4 size-2.5 rounded-full bg-yellow-200" />
            <div className="absolute bottom-6 right-16 size-3 rounded-full bg-emerald-200" />
          </div>

          <h2 className="mb-3 text-lg font-black leading-snug tracking-tight text-emerald-950 ">
            با دعوت دوستانت، ارتقای رایگان بگیر!
          </h2>
        </section>

        <section className="relative z-10 -mt-2 px-4">
          <div className="flex flex-col gap-2.5 rounded-[24px] border border-emerald-100 bg-white p-3.5 shadow-[0_20px_35px_-8px_rgba(11,83,54,0.08),0_4px_6px_-2px_rgba(0,0,0,0.03)]">
            <div className="relative overflow-hidden rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 to-[#ebfaf2] p-3 text-center">
              <div className="mb-1 text-xs font-semibold text-emerald-700">
                اعتبار هدیه برای هر دو نفر
              </div>
              <div className="flex items-center justify-center gap-1.5 font-black text-emerald-900">
                <span className="text-2xl font-extrabold tracking-tight text-emerald-800">
                  {fa(bothSides)}
                </span>
                <span className="text-sm font-semibold text-emerald-700">
                  تومان
                </span>
              </div>
              <div className="mt-2 flex items-center justify-center gap-2 text-[11px] font-medium text-emerald-800">
                <span className="rounded-full border border-emerald-200 bg-white/90 px-3 py-1 shadow-sm">
                  سهم شما: {fa(bonus)} ت
                </span>
                <span className="font-bold text-emerald-400">+</span>
                <span className="rounded-full border border-emerald-200 bg-white/90 px-3 py-1 shadow-sm">
                  سهم دوستتان: {fa(bonus)} ت
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-medium text-slate-600">
                  <svg
                    className="size-4 text-emerald-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                  وضعیت ظرفیت شما
                </span>
                <span className="font-bold text-emerald-700">
                  {fa(inviteCount)} از {fa(maxInvites)} دعوت انجام شده
                </span>
              </div>
              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${Math.max(maxInvites, 1)}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: maxInvites }, (_, index) => (
                  <div
                    key={index}
                    className={
                      index < inviteCount
                        ? "h-2 rounded-full bg-emerald-500"
                        : "h-2 rounded-full bg-slate-200"
                    }
                  />
                ))}
              </div>
              <div className="flex items-center justify-between px-0.5 text-[10px] font-light text-slate-400">
                <span>سقف هدیه: {fa(giftCap)} تومان</span>
                <span>{fa(remaining)} فرصت باقی‌مانده</span>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-dashed border-emerald-400 bg-slate-100/80 p-2 pl-2">
              <div className="flex flex-col pr-2 text-right">
                <span className="text-[10px] font-medium text-slate-500">
                  کد معرف اختصاصی شما:
                </span>
                <span className="font-mono text-base font-extrabold uppercase tracking-wider text-emerald-800">
                  {isLoading ? "…" : (data?.code ?? "—")}
                </span>
                {isError ? (
                  <span className="text-[10px] text-rose-600">
                    بارگذاری کد دعوت ناموفق بود
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                disabled={!data?.code}
                onClick={() => void copyCode()}
                className="flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-700 shadow-sm transition hover:bg-emerald-50 active:scale-95 disabled:opacity-50"
              >
                {copied ? (
                  <span className="text-emerald-700">کپی شد!</span>
                ) : (
                  <>
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                      />
                    </svg>
                    <span>کپی کد</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        <footer className="relative z-10 px-4 pb-4 pt-3">
          <button
            type="button"
            onClick={openSmsPickContact}
            disabled={!data?.code || data.invitesCompleted}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-bold text-white shadow-[0_10px_25px_-5px_rgba(22,163,74,0.4)] transition hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-60"
          >
            <svg
              className="size-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4-.8L3 20l1.3-3.9A7.7 7.7 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
            ارسال با پیامک
          </button>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setShowPhoneField((value) => !value)}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-2 text-center text-[11px] font-bold leading-4 transition active:scale-[0.98]",
                showPhoneField
                  ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                  : "border-emerald-100 bg-white text-emerald-900 hover:bg-emerald-50",
              )}
            >
              <svg
                className="size-4 text-emerald-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
              به شماره مشخص
            </button>
            <button
              type="button"
              onClick={() => void shareInvite()}
              disabled={!data?.code || data.invitesCompleted}
              className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border border-emerald-100 bg-white px-1.5 py-2 text-center text-[11px] font-bold leading-4 text-emerald-900 transition hover:bg-emerald-50 active:scale-[0.98] disabled:opacity-60"
            >
              <svg
                className="size-4 text-emerald-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.2"
                />
              </svg>
              اشتراک لینک
            </button>
            <button
              type="button"
              onClick={() => setFriendsOpen(true)}
              className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border border-emerald-100 bg-white px-1.5 py-2 text-center text-[11px] font-bold leading-4 text-emerald-900 transition hover:bg-emerald-50 active:scale-[0.98]"
            >
              <svg
                className="size-4 text-emerald-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
              دوستان دعوت‌شده
            </button>
          </div>

          {showPhoneField ? (
            <div className="mt-2 space-y-1.5 rounded-2xl border border-emerald-100 bg-white p-2.5">
              <div className="flex gap-2" dir="ltr">
                <Input
                  type="tel"
                  inputMode="numeric"
                  placeholder="09123456789"
                  className="h-10 rounded-xl bg-white text-center font-mono"
                  value={invitePhone}
                  onChange={(event) =>
                    setInvitePhone(sanitizePhoneInput(event.target.value))
                  }
                />
                <button
                  type="button"
                  disabled={
                    !invitePhoneValid ||
                    !data?.code ||
                    data.invitesCompleted ||
                    checkInvitePhone.isPending
                  }
                  onClick={() => void openSmsToPhone()}
                  className="h-10 shrink-0 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white disabled:opacity-50"
                >
                  {checkInvitePhone.isPending ? "…" : "ارسال"}
                </button>
              </div>
              <p className="text-[10px] leading-4 text-slate-500" dir="rtl">
                فقط شمارهٔ کاربران جدید — قبل از باز شدن پیامک بررسی می‌شود.
              </p>
            </div>
          ) : null}

          <p
            id="invite-rules"
            className="mt-3 px-2 text-center text-[10px] font-normal leading-tight text-slate-500"
          >
            شارژ کیف پول بلافاصله پس از نصب و ثبت‌نام دوست کشاورز شما فعال شده و
            برای نردبان و ارتقای محصولات قابل استفاده است.
          </p>
        </footer>
      </main>

      <Dialog
        open={showFriends}
        onOpenChange={(open) => {
          setFriendsOpen(open);
          if (!open) setIgnoreFriendsQuery(true);
        }}
      >
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle>دوستان دعوت‌شده</DialogTitle>
          </DialogHeader>
          {inviteesQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">در حال بارگذاری…</p>
          ) : inviteesQuery.isError ? (
            <p className="text-sm text-rose-600">بارگذاری لیست ناموفق بود.</p>
          ) : (inviteesQuery.data?.length ?? 0) === 0 ? (
            <p className="text-sm leading-6 text-muted-foreground">
              هنوز کسی با کد شما ثبت‌نام نکرده است.
            </p>
          ) : (
            <ul className="max-h-80 space-y-2 overflow-y-auto">
              {inviteesQuery.data?.map((person) => {
                const joined = person.joinedAt
                  ? new Date(person.joinedAt).toLocaleDateString("fa-IR", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "";
                return (
                  <li
                    key={person.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2.5"
                  >
                    <div className="min-w-0 text-right">
                      <p className="truncate text-sm font-bold text-emerald-950">
                        {person.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {joined}
                      </p>
                    </div>
                    <p
                      className="shrink-0 font-mono text-xs text-emerald-800"
                      dir="ltr"
                    >
                      {person.phone}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
