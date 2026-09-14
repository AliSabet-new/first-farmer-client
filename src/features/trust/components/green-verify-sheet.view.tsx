"use client";

import { useMemo, useState } from "react";
import { FileUp, Loader2, ShieldCheck, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  useCreateSpecialtyVerification,
  useSupplierTrustSummary,
} from "@/features/trust/api/use-supplier-trust.api";
import {
  SUPPLIER_TRUST_STATUS_LABELS,
  TRUST_LEVEL,
} from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type GreenVerifySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessId: number;
  trustLevel?: number | null;
};

/** Documents + identity for green (verified) badge. */
export const GreenVerifySheet = ({
  open,
  onOpenChange,
  businessId,
  trustLevel = 1,
}: GreenVerifySheetProps) => {
  const { data: summary, isLoading } = useSupplierTrustSummary(businessId, open);
  const { mutate: submit, isPending } = useCreateSpecialtyVerification(businessId);
  const [nationalId, setNationalId] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [note, setNote] = useState("");
  const [documents, setDocuments] = useState<File[]>([]);

  const level = summary?.trustLevel ?? trustLevel ?? 1;
  const verification = summary?.specialty;
  const status = verification?.status;
  const canSubmit =
    level < TRUST_LEVEL.VERIFIED &&
    (!status || status === "REJECTED" || status === "CHANGES_REQUESTED");

  const nationalIdDigits = nationalId.replace(/\D/g, "").slice(0, 10);
  const canSend =
    Boolean(fatherName.trim().length >= 2) && nationalIdDigits.length === 10;

  const statusHint = useMemo(() => {
    if (level >= TRUST_LEVEL.VERIFIED) return "نشان سبز تأییدشده فعال است.";
    if (!verification) return null;
    if (status === "PENDING") return "مدارک در صف بررسی ادمین است.";
    if (status === "CHANGES_REQUESTED" || status === "REJECTED") {
      return verification.rejectReason || "می‌توانید دوباره ارسال کنید.";
    }
    return null;
  }, [level, status, verification]);

  const resetForm = () => {
    setNationalId("");
    setFatherName("");
    setNote("");
    setDocuments([]);
  };

  const onSubmit = () => {
    if (!canSend || !canSubmit) return;
    submit(
      {
        nationalId: nationalIdDigits,
        fatherName: fatherName.trim(),
        note: note.trim() || undefined,
        documents,
        documentKinds: documents.map(() => "OTHER"),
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
          <SheetTitle className="text-base">دریافت نشان سبز</SheetTitle>
          <p className="text-[12px] leading-6 text-muted-foreground">
            ارسال مدارک هویتی برای تأیید ادمین
          </p>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pt-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              {statusHint ? (
                <p
                  className={cn(
                    "rounded-xl px-3 py-2 text-[12px] leading-6",
                    status === "PENDING"
                      ? "bg-amber-50 text-amber-900"
                      : status === "REJECTED" || status === "CHANGES_REQUESTED"
                        ? "bg-orange-50 text-orange-900"
                        : "bg-emerald-50 text-emerald-900",
                  )}
                >
                  {status ? `${SUPPLIER_TRUST_STATUS_LABELS[status]} — ` : null}
                  {statusHint}
                </p>
              ) : null}

              {canSubmit ? (
                <>
                  <div className="space-y-2">
                    <label className="text-[12px] font-semibold">کد ملی</label>
                    <Input
                      inputMode="numeric"
                      maxLength={10}
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      placeholder="۱۰ رقم"
                      className="text-left"
                      dir="ltr"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-semibold">نام پدر</label>
                    <Input
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      placeholder="نام پدر"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-semibold">
                      مدارک (اختیاری)
                    </label>
                    <p className="text-[11px] text-muted-foreground">
                      تصویر کارت ملی، جواز کسب یا مدارک مشابه (حداکثر ۱۰ فایل)
                    </p>
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border px-3 py-3 text-[12px] font-semibold text-primary">
                      <FileUp className="size-4" />
                      انتخاب فایل
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          const files = Array.from(e.target.files ?? []);
                          setDocuments((prev) => [...prev, ...files].slice(0, 10));
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {documents.length > 0 ? (
                      <ul className="space-y-1.5">
                        {documents.map((file, index) => (
                          <li
                            key={`${file.name}-${index}`}
                            className="flex items-center gap-2 rounded-lg bg-muted/40 px-2.5 py-2 text-[11px]"
                          >
                            <span className="min-w-0 flex-1 truncate">{file.name}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setDocuments((prev) => prev.filter((_, i) => i !== index))
                              }
                              className="text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-semibold">توضیح (اختیاری)</label>
                    <Input
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="توضیح کوتاه برای ادمین"
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-3 text-[12px] leading-6 text-emerald-900">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                  <p>نشان سبز فعال است یا درخواست در حال بررسی است.</p>
                </div>
              )}
            </>
          )}
        </div>

        {canSubmit ? (
          <div className="border-t border-border/60 px-5 pt-3">
            <Button
              type="button"
              className="w-full"
              disabled={!canSend || isPending}
              onClick={onSubmit}
            >
              {isPending ? <Loader2 className="size-4 animate-spin" /> : "ارسال برای بررسی"}
            </Button>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
