"use client";

import Link from "next/link";
import { Building2, ChevronLeft, Package } from "lucide-react";

import { CombineIcon } from "@/components/combine-icon";
import { DroneIcon } from "@/components/drone-icon";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { SupplierApplicationCategory } from "@/features/businesses/types";
import { SUPPLIER_APPLICATION_CATEGORY_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import { cn } from "@/lib/utils";

export type ApplyCategoryOption = {
  category: SupplierApplicationCategory;
  title?: string;
  subtitle: string;
  href: string;
};

const CATEGORY_ICON: Record<SupplierApplicationCategory, React.ReactNode> = {
  SUPPLIER: <Building2 className="size-5" />,
  INPUTS: <Package className="size-5" />,
  DRONE: <DroneIcon className="size-5" />,
  COMBINE: <CombineIcon className="size-5" />,
};

const CATEGORY_TONE: Record<SupplierApplicationCategory, string> = {
  SUPPLIER: "bg-primary/10 text-primary",
  INPUTS: "bg-emerald-50 text-emerald-700",
  DRONE: "bg-sky-50 text-sky-700",
  COMBINE: "bg-amber-50 text-amber-700",
};

export const buildApplyHref = (category: SupplierApplicationCategory) => {
  if (category === "SUPPLIER") return "/suppliers/apply?category=SUPPLIER";
  if (category === "INPUTS") return "/suppliers/apply?category=INPUTS";
  return `/suppliers/apply?category=${category}&equipment=${category}`;
};

export const ApplyCategorySheet = ({
  open,
  onOpenChange,
  options,
  title = "برای کدام خدمت درخواست می‌دهید؟",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: ApplyCategoryOption[];
  title?: string;
}) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        hideCloseButton
        overlayClassName="z-[300]"
        className="z-[310] mx-auto max-h-[85dvh] w-full max-w-md gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2"
      >
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        <SheetHeader className="px-5 pb-1 pt-3 text-right">
          <SheetTitle className="text-[15px] font-bold">{title}</SheetTitle>
        </SheetHeader>

        <div className="mt-2 space-y-1 px-3" dir="rtl">
          {options.length === 0 ? (
            <p className="px-2 py-6 text-center text-[13px] text-muted-foreground">
              درخواستی برای ثبت باقی نمانده است.
            </p>
          ) : (
            options.map((option) => (
              <Link
                key={option.category}
                href={option.href}
                onClick={() => onOpenChange(false)}
                className="flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-muted/70 active:bg-muted"
              >
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-xl",
                    CATEGORY_TONE[option.category],
                  )}
                >
                  {CATEGORY_ICON[option.category]}
                </span>
                <span className="min-w-0 flex-1 text-right">
                  <span className="block text-[14px] font-semibold">
                    {option.title ?? SUPPLIER_APPLICATION_CATEGORY_LABELS[option.category]}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-5 text-muted-foreground">
                    {option.subtitle}
                  </span>
                </span>
                <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
              </Link>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
