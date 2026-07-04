"use client";

import { Search, Zap } from "lucide-react";

type AdsEmptyStateProps = {
  variant: "empty" | "no-results" | "quick-sale";
  onClearQuickSale?: () => void;
};

export const AdsEmptyState = ({ variant, onClearQuickSale }: AdsEmptyStateProps) => {
  if (variant === "quick-sale") {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-amber-100 to-orange-100">
          <Zap className="text-amber-500" size={40} />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-gray-700">آگهی فوری یافت نشد</h3>
        <p className="mb-6 max-w-sm text-sm text-gray-500">
          در حال حاضر آگهی فوری با این فیلترها وجود ندارد.
        </p>
        {onClearQuickSale && (
          <button
            type="button"
            onClick={onClearQuickSale}
            className="rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-medium text-white"
          >
            غیرفعال کردن فیلتر فوری
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <Search className="mb-4 text-gray-400" size={56} />
      <h3 className="mb-2 text-lg font-semibold text-gray-700">
        {variant === "no-results" ? "نتیجه‌ای یافت نشد" : "آگهی‌ای برای نمایش نیست"}
      </h3>
      <p className="max-w-sm text-sm text-gray-500">
        {variant === "no-results"
          ? "با فیلترهای انتخابی شما نتیجه‌ای یافت نشد. فیلترها را تغییر دهید."
          : "در حال حاضر آگهی تأیید‌شده‌ای برای نمایش وجود ندارد."}
      </p>
    </div>
  );
};
