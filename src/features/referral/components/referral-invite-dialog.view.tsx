"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Gift, MessageSquare, Share2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/format-currency";
import { normalizeIranPhone, sanitizePhoneInput } from "@/lib/phone";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";

import {
  buildInviteSmsBody,
  openNativeSms,
  useCheckInvitePhone,
  useReferralMine,
} from "@/features/referral/api/use-referral.api";

type ReferralInviteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const ReferralInviteDialog = ({ open, onOpenChange }: ReferralInviteDialogProps) => {
  const isAuthenticated = useIsAuthenticated();
  const { data, isLoading, isError, refetch } = useReferralMine(isAuthenticated && open);
  const checkInvitePhone = useCheckInvitePhone();
  const [copied, setCopied] = useState(false);
  const [invitePhone, setInvitePhone] = useState("");

  useEffect(() => {
    if (open && isAuthenticated) {
      void refetch();
    }
  }, [open, isAuthenticated, refetch]);

  const shareUrl = useMemo(() => {
    if (!data) return "";
    if (data.shareUrl) return data.shareUrl;
    if (!data.sharePath || typeof window === "undefined") return "";
    return `${window.location.origin}${data.sharePath}`;
  }, [data]);

  const invitePhoneNormalized = normalizeIranPhone(invitePhone);
  const invitePhoneValid = /^09\d{9}$/.test(invitePhoneNormalized);

  const copyCode = async () => {
    if (!data?.code) return;
    try {
      await navigator.clipboard.writeText(data.code);
      setCopied(true);
      toast.success("کد دعوت کپی شد");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("کپی نشد — کد را دستی کپی کنید");
    }
  };

  const shareInvite = async () => {
    if (!data) return;
    const text = buildInviteSmsBody({
      code: data.code,
      shareUrl,
      bonusPerInvite: data.bonusPerInvite,
    });
    try {
      if (navigator.share) {
        await navigator.share({ title: "دعوت به اول کشاورز", text, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(text);
      toast.success("متن دعوت کپی شد");
    } catch {
      // cancelled
    }
  };

  /** Check phone is new, then open native SMS composer with prefilled message. */
  const openPhoneSmsComposer = async () => {
    if (!data?.code || !shareUrl) {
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
        error instanceof Error
          ? error.message
          : "این شماره قبلاً ثبت شده است",
      );
      return;
    }

    openNativeSms(
      invitePhoneNormalized,
      buildInviteSmsBody({
        code: data.code,
        shareUrl,
        bonusPerInvite: data.bonusPerInvite,
      }),
    );
  };

  if (!isAuthenticated) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-sm rounded-[1.75rem]" dir="rtl">
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle>دعوت از دوستان</DialogTitle>
            <DialogDescription>
              برای دریافت کد دعوت و اعتبار تبلیغات، ابتدا وارد حساب شوید.
            </DialogDescription>
          </DialogHeader>
          <Button
            type="button"
            className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700"
            onClick={() => {
              onOpenChange(false);
              window.location.assign("/auth/signin");
            }}
          >
            ورود / ثبت‌نام
          </Button>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[min(22rem,calc(100%-1.5rem))] gap-0 overflow-hidden rounded-[1.85rem] border border-border/40 p-0 shadow-[0_28px_80px_-24px_rgba(6,78,59,0.45)]"
        dir="rtl"
      >
        <div className="relative overflow-hidden bg-[radial-gradient(120%_90%_at_50%_-10%,#d1fae5_0%,#f0fdf4_45%,#ffffff_80%)] px-5 pb-4 pt-5">
          <DialogHeader className="space-y-1.5 text-center sm:text-center">
            <div className="mx-auto mb-1 flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-md shadow-emerald-700/25">
              <Gift className="size-6" strokeWidth={1.7} />
            </div>
            <DialogTitle className="text-center text-lg font-black text-foreground">
              کد دعوت شما
            </DialogTitle>
            <DialogDescription className="text-center text-[13px] leading-6 text-muted-foreground">
              هر دعوت موفق ={" "}
              <span className="font-semibold text-emerald-700">
                {formatCurrency(data?.bonusPerInvite ?? 20_000)} تومان
              </span>{" "}
              اعتبار برای تو و دوستت
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 rounded-[1.25rem] bg-white px-4 py-3.5 shadow-sm ring-1 ring-emerald-100">
            <p className="text-center text-[11px] font-medium text-muted-foreground">کد دعوت</p>
            <div className="mt-1.5 flex items-center justify-center gap-2">
              <code className="font-mono text-[1.65rem] font-black tracking-[0.22em] text-emerald-800">
                {isLoading ? "…" : (data?.code ?? "—")}
              </code>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="h-8 gap-1 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                disabled={!data?.code}
                onClick={() => void copyCode()}
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "کپی شد" : "کپی"}
              </Button>
            </div>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              {isError
                ? "بارگذاری کد دعوت ناموفق بود"
                : `${data?.inviteCount ?? 0} از ${data?.maxInvites ?? 5} دعوت · ${data?.remainingInvites ?? 0} باقی‌مانده`}
            </p>
          </div>
        </div>

        <div className="space-y-3 bg-background px-5 py-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-foreground">دعوت با پیامک گوشی</p>
            <div className="flex gap-2" dir="ltr">
              <Input
                type="tel"
                inputMode="numeric"
                placeholder="09123456789"
                className="h-11 rounded-xl text-center font-mono"
                value={invitePhone}
                onChange={(e) => setInvitePhone(sanitizePhoneInput(e.target.value))}
              />
              <Button
                type="button"
                className="h-11 shrink-0 gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700"
                disabled={
                  !invitePhoneValid ||
                  !data?.code ||
                  data?.invitesCompleted ||
                  checkInvitePhone.isPending
                }
                onClick={() => void openPhoneSmsComposer()}
              >
                <MessageSquare className="size-4" />
                {checkInvitePhone.isPending ? "…" : "پیامک"}
              </Button>
            </div>
            <p className="text-[11px] leading-5 text-muted-foreground" dir="rtl">
              فقط شمارهٔ کاربران جدید — پیامک از گوشی خودتان ارسال می‌شود.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2 rounded-2xl border-emerald-200 text-emerald-800 hover:bg-emerald-50"
            disabled={!data?.code}
            onClick={() => void shareInvite()}
          >
            <Share2 className="size-4" />
            اشتراک‌گذاری لینک دعوت
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

/** Listens for `referral:open-invite` so hamburger + banner share one dialog. */
export const ReferralInviteHost = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("referral:open-invite", onOpen);
    return () => window.removeEventListener("referral:open-invite", onOpen);
  }, []);

  return <ReferralInviteDialog open={open} onOpenChange={setOpen} />;
};

export const ReferralInviteMenuIcon = Gift;
