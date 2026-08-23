"use client";

import { useMemo, useState } from "react";
import { FileUp, ImageIcon, Loader2, ShieldCheck, Trash2 } from "lucide-react";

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
  useSupplierTrustSummary,
} from "@/features/trust/api/use-supplier-trust.api";
import {
  SUPPLIER_TRUST_STATUS_LABELS,
  TRUST_LEVEL,
} from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type TrustUpgradeSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessId: number;
  trustLevel?: number | null;
};

/** Simple advanced KYC — national ID + id card + selfie (+ optional docs). */
export const TrustUpgradeSheet = ({
  open,
  onOpenChange,
  businessId,
  trustLevel = 1,
}: TrustUpgradeSheetProps) => {
  const { data: summary, isLoading } = useSupplierTrustSummary(businessId, open);
  const { mutate: submit, isPending } = useCreateSupplierTrustVerification(businessId);
  const [nationalId, setNationalId] = useState("");
  const [idCard, setIdCard] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);
  const [idCardPreview, setIdCardPreview] = useState<string | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [extraDocs, setExtraDocs] = useState<File[]>([]);

  const level = summary?.trustLevel ?? trustLevel ?? 1;
  const verification = summary?.identity;
  const status = verification?.status;
  const canSubmit =
    level >= TRUST_LEVEL.VERIFIED &&
    level < TRUST_LEVEL.FEATURED &&
    (!status || status === "REJECTED" || status === "CHANGES_REQUESTED");

  const nationalIdDigits = nationalId.replace(/\D/g, "").slice(0, 10);
  const canSend = Boolean(idCard && selfie && nationalIdDigits.length === 10);

  const statusHint = useMemo(() => {
    if (level < TRUST_LEVEL.VERIFIED) {
      return "ابتدا اطلاعات تخصصی را تکمیل کنید.";
    }
    if (level >= TRUST_LEVEL.FEATURED) return "نشان طلایی تأمین‌کننده منتخب فعال است.";
    if (!verification) return null;
    if (status === "PENDING") return "در صف بررسی ادمین است.";
    if (status === "CHANGES_REQUESTED" || status === "REJECTED") {
      return verification.rejectReason || "می‌توانید دوباره ارسال کنید.";
    }
    return null;
  }, [level, status, verification]);

  const resetForm = () => {
    setNationalId("");
    setIdCard(null);
    setSelfie(null);
    if (idCardPreview) URL.revokeObjectURL(idCardPreview);
    if (selfiePreview) URL.revokeObjectURL(selfiePreview);
    setIdCardPreview(null);
    setSelfiePreview(null);
    setExtraDocs([]);
  };

  const onSubmit = () => {
    if (!idCard || !selfie || nationalIdDigits.length !== 10) return;
    submit(
      {
        nationalId: nationalIdDigits,
        idCard,
        selfie,
        documents: extraDocs,
        documentKinds: extraDocs.map(() => "OTHER"),
      },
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
          <SheetTitle className="text-base">احراز هویت پیشرفته</SheetTitle>
          <p className="text-[12px] leading-6 text-muted-foreground">
            برای دریافت نشان آبی تأمین‌کننده فعال
          </p>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pt-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : null}

          {statusHint ? (
            <p
              className={cn(
                "text-[12px] leading-6",
                status === "PENDING" ? "text-amber-800" : "text-muted-foreground",
              )}
            >
              {verification?.status ? `${SUPPLIER_TRUST_STATUS_LABELS[verification.status]} — ` : ""}
              {statusHint}
            </p>
          ) : null}

          {canSubmit ? (
            <>
              <div>
                <label className="text-[13px] font-medium">کد ملی</label>
                <Input
                  className="mt-1 text-center tracking-widest"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="0012345678"
                  value={nationalIdDigits}
                  onChange={(event) => setNationalId(event.target.value)}
                />
              </div>

              <SimplePhoto
                label="تصویر کارت ملی"
                preview={idCardPreview}
                onPick={(file) => {
                  if (idCardPreview) URL.revokeObjectURL(idCardPreview);
                  setIdCard(file);
                  setIdCardPreview(file ? URL.createObjectURL(file) : null);
                }}
                onClear={() => {
                  setIdCard(null);
                  if (idCardPreview) URL.revokeObjectURL(idCardPreview);
                  setIdCardPreview(null);
                }}
              />

              <SimplePhoto
                label="تصویر سلفی"
                preview={selfiePreview}
                onPick={(file) => {
                  if (selfiePreview) URL.revokeObjectURL(selfiePreview);
                  setSelfie(file);
                  setSelfiePreview(file ? URL.createObjectURL(file) : null);
                }}
                onClear={() => {
                  setSelfie(null);
                  if (selfiePreview) URL.revokeObjectURL(selfiePreview);
                  setSelfiePreview(null);
                }}
              />

              <div className="space-y-2">
                <label className="text-[13px] font-medium">مدارک تکمیلی</label>
                <p className="text-[11px] text-muted-foreground">
                  اختیاری — مالکیت، مالی، مجوزها
                </p>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border py-3 text-[13px] font-medium text-muted-foreground">
                  <FileUp className="size-4" />
                  افزودن فایل
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                    multiple
                    className="hidden"
                    onChange={(event) => {
                      const files = Array.from(event.target.files ?? []);
                      setExtraDocs((prev) => [...prev, ...files].slice(0, 8));
                      event.target.value = "";
                    }}
                  />
                </label>
                {extraDocs.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-2 py-1 text-[12px]"
                  >
                    <span className="truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => setExtraDocs((prev) => prev.filter((_, i) => i !== index))}
                      aria-label="حذف"
                    >
                      <Trash2 className="size-3.5 text-muted-foreground" />
                    </button>
                  </div>
                ))}
              </div>

              <Button
                className="w-full rounded-xl"
                disabled={isPending || !canSend}
                onClick={onSubmit}
              >
                {isPending ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
                ارسال برای بررسی
              </Button>
            </>
          ) : null}

          {level >= TRUST_LEVEL.FEATURED ? (
            <p className="text-center text-[13px] font-semibold text-amber-700">
              نشان طلایی تأمین‌کننده منتخب فعال است
            </p>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};

const SimplePhoto = ({
  label,
  preview,
  onPick,
  onClear,
}: {
  label: string;
  preview: string | null;
  onPick: (file: File | null) => void;
  onClear: () => void;
}) => (
  <div className="space-y-2">
    <label className="text-[13px] font-medium">{label}</label>
    {preview ? (
      <div className="relative overflow-hidden rounded-xl border border-border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview} alt="" className="h-36 w-full object-cover" />
        <button
          type="button"
          onClick={onClear}
          className="absolute left-2 top-2 rounded-full bg-black/55 p-1.5 text-white"
          aria-label="حذف"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    ) : (
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border py-8 text-[13px] font-medium text-muted-foreground">
        <ImageIcon className="size-5" />
        انتخاب عکس
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(event) => {
            onPick(event.target.files?.[0] ?? null);
            event.target.value = "";
          }}
        />
      </label>
    )}
  </div>
);
