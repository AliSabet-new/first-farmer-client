"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { ProductListCard } from "@/features/products/components/product-list-card";
import { ProductListShimmer } from "@/features/products/components/products-shimmer";
import { useProductSpecialSalesFeed } from "@/features/products/api/use-product-special-sales-feed.api";

export const ProductsSpecialSalesPage = () => {
  const router = useRouter();
  const { data: items = [], isLoading } = useProductSpecialSalesFeed(24);

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28"
      dir="rtl"
    >
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-sm font-semibold text-foreground">
              محصولات فروش ویژه
            </h1>
            <p className="truncate text-[11px] text-muted-foreground">
              پیشنهادات منتخب اول‌کشاورز
            </p>
          </div>
          <div className="size-9 shrink-0" aria-hidden />
        </div>
      </header>

      <main className="min-w-0 py-3">
        {isLoading ? (
          <ProductListShimmer count={8} />
        ) : items.length === 0 ? (
          <p className="px-4 py-16 text-center text-sm text-muted-foreground">
            فعلاً محصول فروش ویژه‌ای فعال نیست.
          </p>
        ) : (
          <div className="flex w-full flex-col gap-[2px] overflow-hidden">
            {items.map((item) => (
              <ProductListCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
