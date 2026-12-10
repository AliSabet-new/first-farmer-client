"use client";

import { useMemo } from "react";
import { MapPinned, X, Zap } from "lucide-react";

import { SearchSelect } from "@/components/search-select";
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

type ProductsFilterDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CategoryOption[];
  categoryId: number | null;
  onCategoryChange: (categoryId: number | null) => void;
  priceMin: string;
  priceMax: string;
  onPriceMinChange: (value: string) => void;
  onPriceMaxChange: (value: string) => void;
  publishedWithin: "today" | "yesterday" | "older" | null;
  onPublishedWithinChange: (value: "today" | "yesterday" | "older" | null) => void;
  quickSaleActive: boolean;
  onQuickSaleToggle: () => void;
  onMapActive: boolean;
  onOnMapToggle: () => void;
  onApply: () => void;
  onClear: () => void;
};

const DATE_OPTIONS: Array<{ value: "today" | "yesterday" | "older" | null; label: string }> = [
  { value: null, label: "همه زمان‌ها" },
  { value: "today", label: "امروز" },
  { value: "yesterday", label: "دیروز" },
  { value: "older", label: "قدیمی‌تر" },
];

const ALL_CATEGORIES_OPTION: CategoryOption = {
  id: -1,
  name: "همه دسته‌ها",
  slug: "__all__",
};

const categorySearchSelectConfig = {
  valueField: "id" as const,
  searchFields: ["name"] as Array<keyof CategoryOption>,
  getOptionLabel: (item: CategoryOption) => item.name,
};

export const ProductsFilterDrawer = ({
  open,
  onOpenChange,
  categories,
  categoryId,
  onCategoryChange,
  priceMin,
  priceMax,
  onPriceMinChange,
  onPriceMaxChange,
  publishedWithin,
  onPublishedWithinChange,
  quickSaleActive,
  onQuickSaleToggle,
  onMapActive,
  onOnMapToggle,
  onApply,
  onClear,
}: ProductsFilterDrawerProps) => {
  const categorySelectData = useMemo(() => {
    const list = Array.isArray(categories) ? categories : [];
    return [ALL_CATEGORIES_OPTION, ...list];
  }, [categories]);
  const hasCategories = categorySelectData.length > 1;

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
            <SheetTitle className="text-sm">فیلتر محصولات</SheetTitle>
            <SheetDescription className="text-xs">
              دسته‌بندی، قیمت، زمان انتشار، نقشه و فروش فوری
            </SheetDescription>
          </SheetHeader>
        </div>

        <div className="space-y-5 overflow-y-auto px-1 pb-2 scrollbar-none">
          <button
            type="button"
            onClick={onQuickSaleToggle}
            className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-sm font-medium ${
              quickSaleActive
                ? "border-amber-500 bg-amber-50 text-amber-800"
                : "border-gray-200 bg-white text-gray-700"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Zap size={16} />
              فقط محصولات فوری
            </span>
            <span className="text-xs">{quickSaleActive ? "فعال" : "غیرفعال"}</span>
          </button>

          <button
            type="button"
            onClick={onOnMapToggle}
            className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-sm font-medium ${
              onMapActive
                ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                : "border-gray-200 bg-white text-gray-700"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <MapPinned size={16} />
              فقط محصولات روی نقشه
            </span>
            <span className="text-xs">{onMapActive ? "فعال" : "غیرفعال"}</span>
          </button>

          {hasCategories ? (
            <SearchSelect
              data={categorySelectData}
              value={categoryId ?? ALL_CATEGORIES_OPTION.id}
              onChange={(value) =>
                onCategoryChange(value === ALL_CATEGORIES_OPTION.id ? null : value)
              }
              config={categorySearchSelectConfig}
              label="دسته‌بندی"
              placeholder="همه دسته‌ها"
              searchPlaceholder="جستجوی دسته..."
              emptyState="دسته‌ای یافت نشد"
            />
          ) : null}

          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-800">محدوده قیمت (تومان)</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                inputMode="numeric"
                placeholder="حداقل"
                dir="ltr"
                value={formatGroupedDigits(priceMin)}
                onChange={(event) => onPriceMinChange(digitsOnly(event.target.value))}
                className="rounded-lg border px-3 py-2 text-sm tabular-nums focus:outline-none"
              />
              <input
                type="text"
                inputMode="numeric"
                placeholder="حداکثر"
                dir="ltr"
                value={formatGroupedDigits(priceMax)}
                onChange={(event) => onPriceMaxChange(digitsOnly(event.target.value))}
                className="rounded-lg border px-3 py-2 text-sm tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-800">زمان انتشار</p>
            <div className="flex flex-wrap gap-2">
              {DATE_OPTIONS.map((option) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => onPublishedWithinChange(option.value)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                    publishedWithin === option.value
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-gray-200 bg-white text-gray-600"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClear}
              className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm font-semibold text-gray-600"
            >
              پاک کردن
            </button>
            <button
              type="button"
              onClick={onApply}
              className="flex-1 rounded-lg bg-newreezGreen py-2.5 text-sm font-semibold text-white"
            >
              اعمال فیلتر
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
