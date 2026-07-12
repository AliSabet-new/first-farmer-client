"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ExternalLink,
  MapPinned,
  Navigation,
  Route,
  Scale,
  Sparkles,
  Tag,
  X,
} from "lucide-react";

import type { MapMarkerItem } from "@/features/map/api/map.types";
import { buildGoogleMapsDirectionsUrl, formatMapPrice } from "@/features/map/map.utils";
import { useProductDetail } from "@/features/products/api/use-product-detail.api";

type MapMarkerSheetProps = {
  item: MapMarkerItem | null;
  userLocation: { latitude: number; longitude: number } | null;
  routeMeta: { distanceKm: number; durationMin: number } | null;
  isRouting: boolean;
  onClose: () => void;
  onNavigate: () => void;
  onClearRoute: () => void;
};

export const MapMarkerSheet = ({
  item,
  userLocation,
  routeMeta,
  isRouting,
  onClose,
  onNavigate,
  onClearRoute,
}: MapMarkerSheetProps) => {
  const productId = item?.kind === "product" ? item.id : null;
  const { product, isLoading, isError } = useProductDetail(productId);

  const title =
    product?.title ??
    item?.title.replace(/^\[seed-landing\]\s*/, "") ??
    "";
  const coverImage =
    product?.images[0]?.url ?? item?.coverImage ?? null;
  const location =
    product?.locationLabel ||
    [product?.cityName ?? item?.cityName, product?.provinceName ?? item?.provinceName]
      .filter(Boolean)
      .join("، ") ||
    item?.locationLabel ||
    "موقعیت ثبت‌شده";
  const priceLabel =
    product?.discountedPriceLabel ??
    product?.priceLabel ??
    (item ? formatMapPrice(item.price) : null);
  const originalPriceLabel =
    product?.discountedPriceLabel && product.priceLabel ? product.priceLabel : null;
  const googleUrl = item
    ? buildGoogleMapsDirectionsUrl(
        { latitude: item.latitude, longitude: item.longitude },
        userLocation,
      )
    : "#";
  const href = item?.href ?? (productId ? `/products/${productId}` : "#");
  const description = product?.description?.trim() || null;

  return (
    <AnimatePresence>
      {item ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center p-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
          <motion.div
            key={item.id}
            initial={{ y: 80, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="pointer-events-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/18 bg-[#06140e]/93 shadow-[0_28px_80px_rgba(0,0,0,0.6)] backdrop-blur-2xl"
          >
            <div className="relative h-44 w-full overflow-hidden">
              {coverImage ? (
                <Image
                  src={coverImage}
                  alt={title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 448px) 100vw, 448px"
                  unoptimized
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary to-primary/70 text-primary-foreground/50">
                  <MapPinned className="size-12" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#06140e] via-[#06140e]/50 to-transparent" />
              <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/40 to-transparent" />

              <button
                type="button"
                onClick={onClose}
                className="absolute left-3 top-3 rounded-lg border border-white/20 bg-black/40 p-2 text-white backdrop-blur"
                aria-label="بستن"
              >
                <X className="size-4" />
              </button>

              <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[11px] font-black text-primary-foreground">
                  <Sparkles className="size-3" />
                  محصول
                </span>
                {product?.promotionBadgeLabel ? (
                  <span className="rounded-md bg-secondary px-2 py-1 text-[10px] font-black text-secondary-foreground">
                    {product.promotionBadgeLabel}
                  </span>
                ) : null}
              </div>

              <div className="absolute inset-x-0 bottom-0 px-4 pb-3">
                <h3 className="line-clamp-2 text-base font-black leading-7 text-white drop-shadow">
                  {title}
                </h3>
                <p className="mt-0.5 inline-flex max-w-full items-center gap-1 text-xs text-white/70">
                  <MapPinned className="size-3.5 shrink-0 text-secondary" />
                  <span className="truncate">{location}</span>
                </p>
              </div>
            </div>

            <div className="space-y-3 px-4 pb-4 pt-2">
              {isLoading ? (
                <div className="space-y-2">
                  <div className="h-7 w-40 animate-pulse rounded-md bg-white/10" />
                  <div className="h-4 w-full animate-pulse rounded-md bg-white/8" />
                  <div className="h-4 w-2/3 animate-pulse rounded-md bg-white/8" />
                </div>
              ) : (
                <>
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      {priceLabel ? (
                        <p className="text-xl font-black tracking-tight text-secondary">{priceLabel}</p>
                      ) : product?.isNegotiable ? (
                        <p className="text-base font-bold text-white/80">قیمت توافقی</p>
                      ) : (
                        <p className="text-sm text-white/45">قیمت اعلام نشده</p>
                      )}
                      {originalPriceLabel ? (
                        <p className="mt-0.5 text-xs text-white/40 line-through">{originalPriceLabel}</p>
                      ) : null}
                    </div>
                    {product?.discountPercent ? (
                      <span className="rounded-md bg-rose-500/90 px-2 py-1 text-[11px] font-black text-white">
                        {product.discountPercent}٪ تخفیف
                      </span>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {product?.categoryName ? (
                      <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
                        <p className="inline-flex items-center gap-1 text-[10px] text-white/45">
                          <Tag className="size-3" />
                          دسته‌بندی
                        </p>
                        <p className="mt-1 truncate text-xs font-bold text-white">{product.categoryName}</p>
                      </div>
                    ) : null}
                    {product?.weightLabel ? (
                      <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
                        <p className="inline-flex items-center gap-1 text-[10px] text-white/45">
                          <Scale className="size-3" />
                          وزن
                        </p>
                        <p className="mt-1 truncate text-xs font-bold text-white">
                          {product.weightLabel} {product.weightUnit}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  {description ? (
                    <p className="line-clamp-2 text-xs leading-6 text-white/60">{description}</p>
                  ) : isError ? (
                    <p className="text-xs text-white/40">جزئیات کامل در دسترس نیست — می‌توانید صفحه محصول را باز کنید.</p>
                  ) : null}
                </>
              )}

              {routeMeta ? (
                <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/15 px-3 py-2.5 text-xs text-primary-foreground/90">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-secondary">
                    <Route className="size-3.5" />
                    مسیر آماده
                  </span>
                  <span className="tabular-nums text-white/85">
                    {routeMeta.distanceKm.toFixed(1)} کیلومتر ·{" "}
                    {Math.max(1, Math.round(routeMeta.durationMin))} دقیقه
                  </span>
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isRouting}
                  onClick={routeMeta ? onClearRoute : onNavigate}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 text-sm font-semibold text-white transition hover:bg-white/14 disabled:opacity-60"
                >
                  <Navigation className="size-4 text-secondary" />
                  {isRouting ? "مسیریابی…" : routeMeta ? "پاک‌کردن مسیر" : "مسیریابی"}
                </button>
                <Link
                  href={href}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-l from-primary via-primary to-secondary text-sm font-black text-primary-foreground"
                >
                  مشاهده محصول
                </Link>
                <a
                  href={googleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="col-span-2 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-[#0b1f14]"
                >
                  <ExternalLink className="size-4" />
                  باز کردن در Google Maps
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
};
