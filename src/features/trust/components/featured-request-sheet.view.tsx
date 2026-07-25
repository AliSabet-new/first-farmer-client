"use client";

import { useState } from "react";
import { Award, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  useCreateFeaturedRequest,
  useSupplierTrustSummary,
} from "@/features/trust/api/use-supplier-trust.api";
import {
  SUPPLIER_TRUST_STATUS_LABELS,
  TRUST_LEVEL,
  TRUST_LEVEL_BENEFITS,
} from "@/features/trust/trust.types";

type FeaturedRequestSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessId: number;
};

export const FeaturedRequestSheet = ({
  open,
  onOpenChange,
  businessId,
}: FeaturedRequestSheetProps) => {
  const { data: summary, isLoading } = useSupplierTrustSummary(businessId, open);
  const { mutate: submit, isPending } = useCreateFeaturedRequest(businessId);
  const [note, setNote] = useState("");

  const level = summary?.trustLevel ?? 1;
  const featured = summary?.featured;
  const canSubmit =
    level >= TRUST_LEVEL.ACTIVE &&
    level < TRUST_LEVEL.FEATURED &&
    (!featured || featured.status === "REJECTED" || featured.status === "CHANGES_REQUESTED");

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        hideCloseButton
        overlayClassName="z-[300]"
        className="z-[310] mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2"
      >
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        <SheetHeader className="px-5 pb-0 pt-3 text-right">
          <SheetTitle className="text-base">نشان منتخب اول کشاورز</SheetTitle>
          <p className="text-[12px] leading-6 text-muted-foreground">
            ارزیابی توسط تیم اول کشاورز — فرم پیچیده‌ای ندارد
          </p>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pt-4">
          <ul className="space-y-1 text-[12px] leading-6 text-muted-foreground">
            <li>سابقه فعالیت و رضایت کاربران</li>
            <li>اطلاعات کامل و محصولات به‌روز</li>
            <li>پاسخ‌گویی و عدم تخلف</li>
            <li>بررسی وضعیت مالی توسط ادمین</li>
          </ul>

          <div>
            <p className="text-[12px] font-semibold">مزایا</p>
            <ul className="mt-1 space-y-1">
              {TRUST_LEVEL_BENEFITS[4].map((item) => (
                <li key={item} className="text-[11px] text-muted-foreground">
                  • {item}
                </li>
              ))}
            </ul>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : null}

          {featured?.status ? (
            <p className="text-[12px] text-muted-foreground">
              {SUPPLIER_TRUST_STATUS_LABELS[featured.status]}
              {featured.rejectReason ? ` — ${featured.rejectReason}` : ""}
            </p>
          ) : null}

          {level < TRUST_LEVEL.ACTIVE ? (
            <p className="text-[12px] text-muted-foreground">
              ابتدا احراز هویت پیشرفته را تکمیل کنید.
            </p>
          ) : null}

          {canSubmit ? (
            <>
              <div>
                <label className="text-[13px] font-medium">توضیح اختیاری</label>
                <Textarea
                  className="mt-1 min-h-24"
                  placeholder="سابقه همکاری، حجم تأمین، ..."
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </div>
              <Button
                className="w-full rounded-xl"
                disabled={isPending}
                onClick={() =>
                  submit(
                    { note: note.trim() || undefined },
                    { onSuccess: () => onOpenChange(false) },
                  )
                }
              >
                {isPending ? <Loader2 className="size-4 animate-spin" /> : <Award className="size-4" />}
                ثبت درخواست ارزیابی
              </Button>
            </>
          ) : null}

          {level >= TRUST_LEVEL.FEATURED ? (
            <p className="text-center text-[13px] font-semibold text-amber-700">
              نشان طلایی منتخب فعال است
            </p>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};
