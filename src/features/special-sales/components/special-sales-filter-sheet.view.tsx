"use client";

import { Search, X } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { digitsOnly, formatGroupedDigits } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

import type { CategoryOption } from "@/features/ads/api/classified-feed.types";

type SpecialSalesFilterSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  searchPlaceholder: string;
  search: string;
  onSearchChange: (value: string) => void;
  categories: CategoryOption[];
  categoryId: number | null;
  onCategoryChange: (categoryId: number | null) => void;
  priceMin: string;
  priceMax: string;
  onPriceMinChange: (value: string) => void;
  onPriceMaxChange: (value: string) => void;
  onApply: () => void;
  onClear: () => void;
};

export const SpecialSalesFilterSheet = ({
  open,
  onOpenChange,
  title,
  searchPlaceholder,
  search,
  onSearchChange,
  categories,
  categoryId,
  onCategoryChange,
  priceMin,
  priceMax,
  onPriceMinChange,
  onPriceMaxChange,
  onApply,
  onClear,
}: SpecialSalesFilterSheetProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        overlayClassName="z-[300]"
        className={cn(
          "z-[310] mx-auto max-h-[85vh] max-w-md rounded-t-2xl",
          "[&>button]:hidden",
        )}
      >
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute left-4 top-4 z-10 flex size-9 items-center justify-center rounded-full bg-muted/80 transition-colors hover:bg-muted"
            aria-label="بستن"
          >
            <X className="size-4 text-muted-foreground" />
          </button>

          <SheetHeader className="pt-2">
            <SheetTitle className="text-sm">{title}</SheetTitle>
            <SheetDescription className="text-xs">
              جستجو، دسته‌بندی و محدوده قیمت
            </SheetDescription>
          </SheetHeader>
        </div>

        <div className="space-y-5 overflow-y-auto px-1 pb-2 scrollbar-none">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">جستجو</p>
            <div className="relative">
              <input
                dir="rtl"
                type="text"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 pe-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">دسته‌بندی</p>
            <select
              dir="rtl"
              value={categoryId ?? ""}
              onChange={(event) => {
                const value = event.target.value;
                onCategoryChange(value ? Number(value) : null);
              }}
              className="w-full appearance-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              aria-label="انتخاب دسته‌بندی"
            >
              <option value="">همه دسته‌ها</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">
              محدوده قیمت (تومان)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                inputMode="numeric"
                placeholder="حداقل"
                dir="ltr"
                value={formatGroupedDigits(priceMin)}
                onChange={(event) =>
                  onPriceMinChange(digitsOnly(event.target.value))
                }
                className="rounded-lg border border-border px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <input
                type="text"
                inputMode="numeric"
                placeholder="حداکثر"
                dir="ltr"
                value={formatGroupedDigits(priceMax)}
                onChange={(event) =>
                  onPriceMaxChange(digitsOnly(event.target.value))
                }
                className="rounded-lg border border-border px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClear}
              className="flex-1 rounded-lg border border-border py-2.5 text-sm font-semibold text-muted-foreground"
            >
              پاک کردن
            </button>
            <button
              type="button"
              onClick={onApply}
              className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
            >
              اعمال
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
