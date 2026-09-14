"use client";

import { Award, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useSupplierTrustSummary } from "@/features/trust/api/use-supplier-trust.api";
import {
  TRUST_LEVEL,
  TRUST_LEVEL_BENEFITS,
} from "@/features/trust/trust.types";

type FeaturedRequestSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessId: number;
};

/** Supplier-facing sheet kept for compatibility — self-serve gold is admin-only for now. */
export const FeaturedRequestSheet = ({
  open,
  onOpenChange,
  businessId,
}: FeaturedRequestSheetProps) => {
  const { data: summary, isLoading } = useSupplierTrustSummary(businessId, open);
  const level = summary?.trustLevel ?? 1;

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
            این سطح فعلاً فقط توسط تیم اول کشاورز اختصاص داده می‌شود.
          </p>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pt-4">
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
          ) : (
            <p className="rounded-xl bg-slate-50 px-3 py-3 text-[12px] leading-6 text-slate-700 ring-1 ring-slate-200/80">
              برای دریافت اولویت نمایش و نشان طلایی، نیازی به ثبت درخواست از این
              صفحه نیست؛ در صورت واجد شرایط بودن، تیم پشتیبانی آن را برای شما فعال
              می‌کند.
            </p>
          )}
        </div>

        <div className="border-t border-border/60 px-5 pt-3">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => onOpenChange(false)}
          >
            متوجه شدم
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
