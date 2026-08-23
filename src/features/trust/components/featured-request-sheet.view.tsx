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
    level >= TRUST_LEVEL.VERIFIED &&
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
          <SheetTitle className="text-base">نشان طلایی منتخب اول کشاورز</SheetTitle>
          <p className="text-[12px] leading-6 text-muted-foreground">
            ارزیابی و امتیازدهی توسط تیم اول کشاورز
          </p>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pt-4">
          <ul className="space-y-1 text-[12px] leading-6 text-muted-foreground">
            <li>سابقه فعالیت و رضایت کاربران</li>
            <li>اطلاعات کامل و محصولات به‌روز</li>
            <li>پاسخ‌گویی و عدم تخلف</li>
            <li>امتیاز و تأیید نهایی توسط ادمین</li>
          </ul>

          <div>
            <p className="text-[12px] font-semibold">مزایا</p>
            <ul className="mt-1 space-y-1">
              {TRUST_LEVEL_BENEFITS[3].map((item) => (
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
          ) : level >= TRUST_LEVEL.FEATURED ? (
            <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-3 text-[12px] leading-6 text-amber-900">
              <Award className="mt-0.5 size-4 shrink-0" />
              <p>نشان طلایی منتخب فعال است</p>
            </div>
          ) : featured?.status === "PENDING" ? (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-[12px] leading-6 text-amber-900">
              {SUPPLIER_TRUST_STATUS_LABELS.PENDING} — نتیجه از طریق اعلان اعلام می‌شود.
            </p>
          ) : canSubmit ? (
            <div className="space-y-2">
              <label className="text-[12px] font-semibold">یادداشت برای ادمین (اختیاری)</label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="توضیح کوتاه درباره فعالیت و آمادگی برای ارزیابی"
              />
            </div>
          ) : (
            <p className="text-[12px] leading-6 text-muted-foreground">
              ابتدا باید نشان سبز را دریافت کنید.
            </p>
          )}
        </div>

        {canSubmit ? (
          <div className="border-t border-border/60 px-5 pt-3">
            <Button
              type="button"
              className="w-full"
              disabled={isPending}
              onClick={() =>
                submit(
                  { note: note.trim() || undefined },
                  {
                    onSuccess: () => {
                      setNote("");
                      onOpenChange(false);
                    },
                  },
                )
              }
            >
              {isPending ? <Loader2 className="size-4 animate-spin" /> : "ثبت درخواست ارزیابی"}
            </Button>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
