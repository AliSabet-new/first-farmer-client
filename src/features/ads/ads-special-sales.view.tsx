"use client";

import { AdGridCard } from "@/features/ads/components/ad-grid-card";
import { AdGridShimmer } from "@/features/ads/components/ads-shimmer";
import { useClassifiedSpecialSalesFeed } from "@/features/ads/api/use-classified-special-sales-feed.api";

export const AdsSpecialSalesPage = () => {
  const { data: items = [], isLoading } = useClassifiedSpecialSalesFeed(24);

  return (
    <div className="min-h-screen bg-slate-50/80 pb-24 pt-4">
      <div className="mb-3 px-3 text-right">
        <h1 className="text-base font-bold text-gray-900">پیشنهادات منتخب اول کشاورز</h1>
        <p className="text-xs text-gray-500">آگهی‌های فروش ویژه با تخفیف محدود</p>
      </div>

      {isLoading ? (
        <AdGridShimmer count={8} />
      ) : items.length === 0 ? (        <p className="py-16 text-center text-sm text-gray-500">فعلاً فروش ویژه‌ای فعال نیست.</p>
      ) : (
        <div className="grid grid-cols-2 gap-1.5 px-1.5">
          {items.map((item) => (
            <AdGridCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};
