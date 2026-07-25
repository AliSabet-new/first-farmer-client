"use client";

import { useMemo, useState } from "react";
import { ImageIcon, Loader2, ShieldCheck, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  useCreateSupplierTrustVerification,
  useSupplierTrustVerification,
} from "@/features/trust/api/use-supplier-trust.api";
import {
  SUPPLIER_TRUST_STATUS_LABELS,
  TRUST_LEVEL_LABELS,
} from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type TrustUpgradeSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessId: number;
  trustLevel?: number | null;
};

export const TrustUpgradeSheet = ({
  open,
  onOpenChange,
  businessId,
  trustLevel = 1,
}: TrustUpgradeSheetProps) => {
  const { data: verification, isLoading } = useSupplierTrustVerification(businessId, open);
  const { mutate: submit, isPending } = useCreateSupplierTrustVerification(businessId);
  const [photo, setPhoto] = useState<File | null>(null);
  const [nationalId, setNationalId] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const level = trustLevel ?? 1;
  const status = verification?.status;
  const canSubmit =
    level < 2 &&
    (!status || status === "REJECTED" || status === "CHANGES_REQUESTED");

  const nationalIdDigits = nationalId.replace(/\D/g, "").slice(0, 10);
  const canSend = Boolean(photo && nationalIdDigits.length === 10);

  const statusHint = useMemo(() => {
    if (level >= 2) return "پروفایل شما به سطح ۲ رسیده است.";
    if (!verification) return null;
    if (status === "PENDING") return "درخواست شما در صف بررسی ادمین است.";
    if (status === "APPROVED") return "احراز هویت تأیید شده است.";
    if (status === "CHANGES_REQUESTED") {
      return verification.rejectReason
        ? `نیاز به اصلاح: ${verification.rejectReason}`
        : "ادمین درخواست اصلاح اطلاعات کرده است.";
    }
    if (status === "REJECTED") {
      return verification.rejectReason
        ? `رد شده: ${verification.rejectReason}`
        : "درخواست قبلی رد شده؛ می‌توانید دوباره ارسال کنید.";
    }
    return null;
  }, [level, status, verification]);

  const resetForm = () => {
    setPhoto(null);
    setNationalId("");
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
  };

  const onSubmit = () => {
    if (!photo || nationalIdDigits.length !== 10) return;
    submit(
      { photo, nationalId: nationalIdDigits },
      {
        onSuccess: () => {
          resetForm();
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) resetForm();
      }}
    >
      <SheetContent
        side="bottom"
        hideCloseButton
        overlayClassName="z-[300]"
        className="z-[310] mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2"
      >
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        <SheetHeader className="px-5 pb-0 pt-3 text-right">
          <SheetTitle className="text-base">ارتقاء اعتماد — سطح ۲</SheetTitle>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pt-4">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2.5 text-[12px] leading-6 text-emerald-900">
            <p className="font-semibold">
              وضعیت فعلی: {TRUST_LEVEL_LABELS[level] ?? `سطح ${level}`}
            </p>
            <p className="mt-1 text-emerald-800/90">
              فقط یک عکس و کد ملی کافی است تا نشان «هویت تأییدشده» دریافت کنید.
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : null}

          {statusHint ? (
            <div
              className={cn(
                "rounded-xl border px-3 py-2.5 text-[12px] leading-6",
                status === "PENDING"
                  ? "border-amber-200 bg-amber-50 text-amber-900"
                  : status === "REJECTED" || status === "CHANGES_REQUESTED"
                    ? "border-orange-200 bg-orange-50 text-orange-900"
                    : "border-border bg-muted/40 text-foreground",
              )}
            >
              {verification?.status ? (
                <p className="font-semibold">
                  {SUPPLIER_TRUST_STATUS_LABELS[verification.status]}
                </p>
              ) : null}
              <p className="mt-0.5">{statusHint}</p>
            </div>
          ) : null}

          {canSubmit ? (
            <>
              <div className="space-y-2">
                <p className="text-sm font-medium">کد ملی</p>
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="0012345678"
                  className="rounded-xl text-center tracking-widest"
                  value={nationalIdDigits}
                  onChange={(event) => setNationalId(event.target.value)}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">عکس</p>
                <p className="text-[11px] text-muted-foreground">
                  تصویر کارت ملی یا چهره واضح کافی است
                </p>
                {photoPreview ? (
                  <div className="relative overflow-hidden rounded-2xl border border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoPreview} alt="" className="h-44 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setPhoto(null);
                        if (photoPreview) URL.revokeObjectURL(photoPreview);
                        setPhotoPreview(null);
                      }}
                      className="absolute left-2 top-2 rounded-full bg-black/60 p-1.5 text-white"
                      aria-label="حذف عکس"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/40 px-3 py-8 text-[13px] font-semibold text-emerald-800">
                    <ImageIcon className="size-6" />
                    انتخاب عکس
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        if (photoPreview) URL.revokeObjectURL(photoPreview);
                        setPhoto(file);
                        setPhotoPreview(file ? URL.createObjectURL(file) : null);
                        event.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>

              <Button
                className="w-full rounded-xl"
                disabled={isPending || !canSend}
                onClick={onSubmit}
              >
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ShieldCheck className="size-4" />
                )}
                ارسال برای بررسی
              </Button>
            </>
          ) : null}

          {level >= 2 ? (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-[13px] font-semibold text-emerald-900">
              <ShieldCheck className="size-5 text-emerald-600" />
              نشان هویت تأییدشده فعال است
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};
