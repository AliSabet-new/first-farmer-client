"use client";

import { ProductListCard } from "@/features/products/components/product-list-card";
import { ProductListShimmer } from "@/features/products/components/products-shimmer";
import { useProductSpecialSalesFeed } from "@/features/products/api/use-product-special-sales-feed.api";

export const ProductsSpecialSalesPage = () => {
  const { data: items = [], isLoading } = useProductSpecialSalesFeed(24);

  return (
    <div className="min-h-screen bg-slate-50/80 pb-24 pt-4">
      <div className="mb-3 px-3 text-right">
        <h1 className="text-base font-bold text-gray-900">پیشنهادات منتخب اول کشاورز</h1>
        <p className="text-xs text-gray-500">محصولات فروش ویژه با تخفیف محدود</p>
      </div>

      {isLoading ? (
        <ProductListShimmer count={8} />
      ) : items.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-500">فعلاً فروش ویژه‌ای فعال نیست.</p>
      ) : (
        <div className="flex w-full flex-col gap-[2px] overflow-hidden">
          {items.map((item) => (
            <ProductListCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};
