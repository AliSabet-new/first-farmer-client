"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Clock3,
  Heart,
  MapPin,
  Package,
  ShoppingBag,
} from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";

import { Image } from "@/components/app-image";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { AdGridShimmer } from "@/features/ads/components/ads-shimmer";
import { useClassifiedSpecialSalesFeed } from "@/features/ads/api/use-classified-special-sales-feed.api";
import { ProductListShimmer } from "@/features/products/components/products-shimmer";
import { useProductSpecialSalesFeed } from "@/features/products/api/use-product-special-sales-feed.api";
import { SpecialSaleTimeRemaining } from "@/features/special-sales/components/special-sale-time-remaining.view";
import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import { cn } from "@/lib/utils";

import type { ClassifiedFeedItem } from "@/features/ads/api/classified-feed.types";
import type { ProductFeedItem } from "@/features/products/api/product-feed.types";
import type { SaveEntityType } from "@/features/saved-items/api/saved-items.types";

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

const CrossPromoBanner = ({
  href,
  src,
  alt,
  width,
  height,
}: {
  href: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}) => (
  <Link
    href={href}
    className="mb-3 block w-full  leading-none transition active:opacity-95"
  >
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      aboveFold
      sizes="(max-width: 448px) 100vw, 448px"
      className=" h-auto w-full object-contain"
    />
  </Link>
);

const formatSpecialSaleLocation = (
  province?: string | null,
  city?: string | null,
) => [province, city].filter(Boolean).join("، ");

type SaveButtonProps = {
  entityType: SaveEntityType;
  entityId: number;
  detailPath: string;
};

const SpecialSaleSaveButton = ({
  entityType,
  entityId,
  detailPath,
}: SaveButtonProps) => {
  const { isSaved, isPending, toggle } = useSavedItem(
    entityType,
    entityId,
    detailPath,
  );

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle();
      }}
      disabled={isPending}
      className="flex size-9 items-center justify-center rounded-full bg-muted/70 text-muted-foreground shadow-sm transition hover:bg-muted disabled:opacity-60"
      aria-label={isSaved ? "حذف از ذخیره‌ها" : "ذخیره"}
    >
      <Heart
        size={16}
        className={
          isSaved ? "fill-rose-500 text-rose-500" : "text-muted-foreground"
        }
      />
    </button>
  );
};

type SpecialSaleProductCardProps = {
  item: ProductFeedItem;
};

const SpecialSaleProductCard = ({ item }: SpecialSaleProductCardProps) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const locationLabel = formatSpecialSaleLocation(
    item.provinceName,
    item.cityName,
  );

  return (
    <Link
      href={`/products/${item.id}`}
      className="block overflow-hidden rounded-md border border-border/70 bg-card shadow-[0_8px_22px_rgba(0,0,0,0.07)]"
    >
      <div className="relative aspect-[1/0.76] w-full overflow-hidden bg-muted">
        <Image
          src={item.coverImageUrl}
          alt={item.title}
          fill
          aboveFold
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover"
        />
      </div>

      <div className="space-y-1.5 px-2.5 pb-2.5 pt-2.5 text-right">
        <h2 className="line-clamp-2 text-sm font-bold leading-5 text-foreground">
          {item.title}
        </h2>

        {locationLabel || item.promotionUntil ? (
          <div className="flex w-full flex-col items-end gap-1 text-right">
            {locationLabel ? (
              <div className="flex w-full items-center justify-start gap-1 text-[10px] text-muted-foreground">
                  <MapPin className="size-3 shrink-0" />
                <span className="truncate text-right">{locationLabel}</span>
              
              </div>
            ) : null}

            {item.promotionUntil ? (
              <div className="flex w-full items-center justify-start gap-1 text-[10px] text-muted-foreground">
                  <Clock3 className="size-3 shrink-0" />
                <SpecialSaleTimeRemaining
                  until={item.promotionUntil}
                  className="text-[10px] text-muted-foreground shrink-0"
                />
                <span className="shrink-0">باقی مانده</span>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="h-px w-full bg-border/70" />

        <div className="flex items-end justify-between gap-2">
          <SpecialSaleSaveButton
            entityType="OWNER_PRODUCT"
            entityId={item.id}
            detailPath={`/products/${item.id}`}
          />

          <div className="text-right">
            {item.isNegotiable ? (
              <p className="text-[11px] font-bold text-muted-foreground">
                توافقی
              </p>
            ) : hasDiscount ? (
              <>
                {item.priceLabel ? (
                  <p className="mb-0.5 text-[9px] text-muted-foreground line-through">
                    {item.priceLabel}
                  </p>
                ) : null}
                <p className="text-[13px] font-extrabold text-primary">
                  {item.discountedPriceLabel}
                  <span className="mr-1 text-[10px] font-bold">تومان</span>
                </p>
              </>
            ) : (
              <p className="text-[13px] font-extrabold text-primary">
                {item.priceLabel ?? "توافقی"}
                {item.priceLabel ? (
                  <span className="mr-1 text-[10px] font-bold">تومان</span>
                ) : null}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

type SpecialSaleAdCardProps = {
  item: ClassifiedFeedItem;
};

const SpecialSaleAdCard = ({ item }: SpecialSaleAdCardProps) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const locationLabel = formatSpecialSaleLocation(
    item.provinceName,
    item.cityName,
  );

  return (
    <Link
      href={`/ads/${item.id}`}
      className="block overflow-hidden rounded-md border border-border/70 bg-card shadow-[0_8px_22px_rgba(0,0,0,0.07)]"
    >
      <div className="relative aspect-[1/0.76] w-full overflow-hidden bg-muted">
        <Image
          src={item.coverImageUrl}
          alt={item.title}
          fill
          aboveFold
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover"
        />
      </div>

      <div className="space-y-1.5 px-2.5 pb-2.5 pt-2.5 text-right">
        <h2 className="line-clamp-2 text-sm font-bold leading-5 text-foreground">
          {item.title}
        </h2>

        {locationLabel || item.promotionUntil ? (
          <div className="flex w-full flex-col items-end gap-1 text-right">
            {locationLabel ? (
              <div className="flex w-full items-center justify-start gap-1 text-[10px] text-muted-foreground">
                <MapPin className="size-3 shrink-0" />
                <span className="truncate text-right">{locationLabel}</span>
              </div>
            ) : null}

            {item.promotionUntil ? (
              <div className="flex w-full items-center justify-start gap-1 text-[10px] text-muted-foreground">
                <Clock3 className="size-3 shrink-0" />
                <SpecialSaleTimeRemaining
                  until={item.promotionUntil}
                  className="text-[10px] text-muted-foreground"
                />

                <span className="shrink-0">باقی مانده</span>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="h-px w-full bg-border/70" />

        <div className="flex items-end justify-between gap-2">
          <SpecialSaleSaveButton
            entityType="CLASSIFIED"
            entityId={item.id}
            detailPath={`/ads/${item.id}`}
          />

          <div className="text-right">
            {item.isShopInquiry ? (
              <p className="text-[11px] font-bold text-muted-foreground">
                استعلام قیمت
              </p>
            ) : item.isNegotiable ? (
              <p className="text-[11px] font-bold text-muted-foreground">
                توافقی
              </p>
            ) : hasDiscount ? (
              <>
                {item.priceLabel ? (
                  <p className="mb-0.5 text-[9px] text-muted-foreground line-through">
                    {item.priceLabel}
                  </p>
                ) : null}
                <p className="text-[13px] font-extrabold text-primary">
                  {item.discountedPriceLabel}
                  <span className="mr-1 text-[10px] font-bold">تومان</span>
                </p>
              </>
            ) : (
              <p className="text-[13px] font-extrabold text-primary">
                {item.priceLabel ?? "توافقی"}
                {item.priceLabel ? (
                  <span className="mr-1 text-[10px] font-bold">تومان</span>
                ) : null}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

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
    <div
      className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28"
      dir="rtl"
    >
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-2 border-b border-border/60 px-3 py-2.5">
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

        <div className="flex gap-1 px-3 py-2">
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

      <main className="min-w-0 pb-3 pt-0">
        {tab === "products" ? (
          <>
            <CrossPromoBanner
              href="/special-sales?tab=ads"
              src="/static-banners/special-products.webp"
              alt="مشاهده آگهی‌های فروش ویژه"
              width={1531}
              height={456}
            />
            {productsQuery.isLoading ? (
              <ProductListShimmer count={8} />
            ) : products.length === 0 ? (
              <p className="px-4 py-16 text-center text-sm text-muted-foreground">
                فعلاً محصول فروش ویژه‌ای فعال نیست.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 px-3">
                {products.map((item) => (
                  <SpecialSaleProductCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <CrossPromoBanner
              href="/special-sales?tab=products"
              src="/static-banners/special-ads.webp"
              alt="مشاهده محصولات فروش ویژه"
              width={1529}
              height={380}
            />
            {adsQuery.isLoading ? (
              <AdGridShimmer count={8} />
            ) : ads.length === 0 ? (
              <p className="px-4 py-16 text-center text-sm text-muted-foreground">
                فعلاً آگهی فروش ویژه‌ای فعال نیست.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 px-3">
                {ads.map((item) => (
                  <SpecialSaleAdCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </>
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
