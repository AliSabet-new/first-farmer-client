"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Gift, UserRound, Users, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/format-currency";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";

import {
  captureReferralFromSearch,
  useReferralMine,
} from "@/features/referral/api/use-referral.api";
import {
  dismissReferralPromoForever,
  openReferralInvite,
  clearLegacyReferralPromoDismiss,
  shouldShowReferralPromo,
} from "@/features/referral/lib/open-referral-invite";

const OPEN_DELAY_MS = 650;

/**
 * Auto-opens as a home promo modal for logged-in users with remaining invites.
 * Close / later = only for this visit · «دیگر نشان نده» = permanent on this device.
 */
export const ReferralInviteBanner = () => {
  const isAuthenticated = useIsAuthenticated();
  const { data, isLoading, isError } = useReferralMine(isAuthenticated);
  const [open, setOpen] = useState(false);
  const [eligible, setEligible] = useState(false);

  useEffect(() => {
    captureReferralFromSearch(window.location.search);
    clearLegacyReferralPromoDismiss();
    setEligible(shouldShowReferralPromo());
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !eligible || isLoading || isError || !data) return;
    if (data.invitesCompleted) return;

    const timer = window.setTimeout(() => setOpen(true), OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [isAuthenticated, eligible, isLoading, isError, data]);

  const closePromo = (permanent: boolean) => {
    if (permanent) dismissReferralPromoForever();
    // Plain close: hide only while staying on this page — shows again next home visit.
    setEligible(false);
    setOpen(false);
  };

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setOpen(true);
      return;
    }
    closePromo(false);
  };

  const goInvite = () => {
    closePromo(false);
    window.setTimeout(() => openReferralInvite(), 200);
  };

  if (!isAuthenticated || !data || data.invitesCompleted) return null;

  const bonusLabel = formatCurrency(data.bonusPerInvite);
  const remaining = data.remainingInvites;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-w-[min(20.5rem,calc(100%-1.75rem))] gap-0 overflow-hidden rounded-[1.85rem] border border-border/40 bg-background p-0 shadow-[0_28px_80px_-24px_rgba(6,78,59,0.55)]"
        dir="rtl"
      >
        {/* Soft top wash */}
        <div className="relative overflow-hidden bg-[radial-gradient(120%_90%_at_50%_-10%,#d1fae5_0%,#f0fdf4_42%,#ffffff_78%)] px-5 pb-2 pt-4">
          <button
            type="button"
            onClick={() => closePromo(false)}
            className="absolute left-3 top-3 z-10 flex size-8 items-center justify-center rounded-full bg-white/80 text-muted-foreground shadow-sm ring-1 ring-black/5 transition hover:bg-white hover:text-foreground"
            aria-label="بستن"
          >
            <X className="size-3.5" />
          </button>

          {/* Dual gift scene */}
          <div className="relative mx-auto mt-2 flex h-[7.25rem] w-full max-w-[15rem] items-end justify-center">
            <motion.span
              aria-hidden
              className="absolute left-[18%] top-2 size-2 rounded-full bg-amber-400/80"
              animate={{ y: [0, -8, 0], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.span
              aria-hidden
              className="absolute right-[22%] top-5 size-1.5 rounded-full bg-emerald-500/70"
              animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
            />
            <motion.span
              aria-hidden
              className="absolute left-1/2 top-0 size-1.5 -translate-x-1/2 rounded-full bg-rose-400/70"
              animate={{ y: [0, -10, 0], opacity: [0.35, 0.95, 0.35] }}
              transition={{ duration: 3.1, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
            />

            <motion.div
              initial={{ x: 18, opacity: 0, rotate: -8 }}
              animate={{ x: 0, opacity: 1, rotate: -6 }}
              transition={{ type: "spring", stiffness: 220, damping: 16 }}
              className="relative z-[1] -ml-2 flex size-[4.25rem] items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-700/30 ring-4 ring-white"
            >
              <UserRound className="absolute -top-1.5 right-1 size-4 rounded-full bg-white p-0.5 text-emerald-700" />
              <Gift className="size-8" strokeWidth={1.6} />
            </motion.div>

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 14 }}
              className="relative z-[2] -mx-1 mb-6 flex size-8 items-center justify-center rounded-full bg-amber-400 text-xs font-black text-amber-950 shadow-md ring-2 ring-white"
            >
              +
            </motion.div>

            <motion.div
              initial={{ x: -18, opacity: 0, rotate: 8 }}
              animate={{ x: 0, opacity: 1, rotate: 6 }}
              transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.05 }}
              className="relative z-[1] -mr-2 flex size-[4.25rem] items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-lime-400 to-emerald-500 text-white shadow-lg shadow-lime-600/25 ring-4 ring-white"
            >
              <Users className="absolute -top-1.5 left-1 size-4 rounded-full bg-white p-0.5 text-emerald-700" />
              <Gift className="size-8" strokeWidth={1.6} />
            </motion.div>
          </div>

          <DialogHeader className="mt-1 space-y-2 text-center">
            <DialogTitle className="text-center text-[1.4rem] font-black leading-snug tracking-tight text-foreground">
              دعوت کن، هر دو برنده شو
            </DialogTitle>
            <DialogDescription className="mx-auto max-w-[16rem] text-center text-[13px] leading-6 text-muted-foreground">
              با هر دوست جدید، هر دو نفر اعتبار ارتقای آگهی هدیه می‌گیرید.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-3 px-5 pb-5 pt-1">
          {/* Reward highlight */}
          <div className="rounded-[1.35rem] bg-emerald-50/90 px-4 py-3.5 text-center ring-1 ring-emerald-100">
            <p className="text-[11px] font-medium text-emerald-700/80">اعتبار هدیه برای هر نفر</p>
            <p className="mt-1 flex items-baseline justify-center gap-1.5">
              <span className="text-[2rem] font-black tracking-tight text-emerald-800">
                {bonusLabel}
              </span>
              <span className="text-sm font-semibold text-emerald-700/80">تومان</span>
            </p>
            <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] text-emerald-700/75">
              <span className="rounded-full bg-white px-2.5 py-1 font-medium shadow-sm ring-1 ring-emerald-100">
                تو {bonusLabel}
              </span>
              <span className="text-emerald-500">+</span>
              <span className="rounded-full bg-white px-2.5 py-1 font-medium shadow-sm ring-1 ring-emerald-100">
                دوستت {bonusLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <Users className="size-3.5 text-emerald-600" />
            <span>
              {remaining} دعوت باقی‌مانده از {data.maxInvites}
            </span>
          </div>

          <Button
            type="button"
            className="h-12 w-full rounded-2xl bg-emerald-600 text-[15px] font-bold shadow-lg shadow-emerald-700/25 hover:bg-emerald-700"
            onClick={goInvite}
          >
            دریافت کد دعوت
          </Button>

          <div className="flex flex-col items-center gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => closePromo(false)}
              className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
            >
              بعداً می‌بینم
            </button>
            <button
              type="button"
              onClick={() => closePromo(true)}
              className="text-[11px] text-muted-foreground/70 underline-offset-2 transition hover:text-muted-foreground hover:underline"
            >
              دیگر این پیشنهاد را نشان نده
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
