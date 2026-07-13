"use client";

import { Suspense } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Package, ShoppingBag } from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { AdGridCard } from "@/features/ads/components/ad-grid-card";
import { AdGridShimmer } from "@/features/ads/components/ads-shimmer";
import { useClassifiedSpecialSalesFeed } from "@/features/ads/api/use-classified-special-sales-feed.api";
import { ProductListCard } from "@/features/products/components/product-list-card";
import { ProductListShimmer } from "@/features/products/components/products-shimmer";
import { useProductSpecialSalesFeed } from "@/features/products/api/use-product-special-sales-feed.api";
import { cn } from "@/lib/utils";

export type SpecialSalesTab = "products" | "ads";

const TabButton = ({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-medium transition",
      active
        ? "bg-primary text-primary-foreground shadow-sm"
        : "bg-muted/60 text-muted-foreground hover:bg-muted",
    )}
  >
    {icon}
    {label}
  </button>
);

const SpecialSalesPageInner = () => {
  const router = useRouter();
  const [tabParam, setTabParam] = useQueryState(
    "tab",
    parseAsString.withDefault("products"),
  );
  const tab: SpecialSalesTab = tabParam === "ads" ? "ads" : "products";

  const productsQuery = useProductSpecialSalesFeed(24);
  const adsQuery = useClassifiedSpecialSalesFeed(24);

  const products = productsQuery.data ?? [];
  const ads = adsQuery.data ?? [];

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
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
              فروش ویژه
            </h1>
            <p className="truncate text-[11px] text-muted-foreground">
              پیشنهادات منتخب اول‌کشاورز
            </p>
          </div>
          <div className="size-9 shrink-0" aria-hidden />
        </div>

        <div className="flex gap-1 px-3 pb-2">
          <TabButton
            active={tab === "products"}
            icon={<Package className="size-4" />}
            label="محصولات"
            onClick={() => void setTabParam("products")}
          />
          <TabButton
            active={tab === "ads"}
            icon={<ShoppingBag className="size-4" />}
            label="آگهی‌ها"
            onClick={() => void setTabParam("ads")}
          />
        </div>
      </header>

      <main className="min-w-0 py-3">
        {tab === "products" ? (
          productsQuery.isLoading ? (
            <ProductListShimmer count={8} />
          ) : products.length === 0 ? (
            <p className="px-4 py-16 text-center text-sm text-muted-foreground">
              فعلاً محصول فروش ویژه‌ای فعال نیست.
            </p>
          ) : (
            <div className="flex w-full flex-col gap-[2px] overflow-hidden">
              {products.map((item) => (
                <ProductListCard key={item.id} item={item} />
              ))}
            </div>
          )
        ) : adsQuery.isLoading ? (
          <AdGridShimmer count={8} />
        ) : ads.length === 0 ? (
          <p className="px-4 py-16 text-center text-sm text-muted-foreground">
            فعلاً آگهی فروش ویژه‌ای فعال نیست.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-1.5 px-1.5">
            {ads.map((item) => (
              <AdGridCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};

export const SpecialSalesPageView = () => (
  <Suspense fallback={null}>
    <SpecialSalesPageInner />
  </Suspense>
);
