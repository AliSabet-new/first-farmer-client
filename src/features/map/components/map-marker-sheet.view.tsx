"use client";

import { ListingImage } from "@/components/app-image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  ExternalLink,
  MapPinned,
  Navigation,
  Phone,
  Route,
  X,
} from "lucide-react";

import { resolveMapMarkerCoverUrl } from "@/features/ads/api/listing-media.utils";
import type { MapMarkerItem } from "@/features/map/api/map.types";
import {
  buildGoogleMapsDirectionsUrl,
  formatMapPrice,
} from "@/features/map/map.utils";
import { useProductDetail } from "@/features/products/api/use-product-detail.api";
import {
  getProcessStatusDisplayLabel,
  processStatusBadgeClass,
} from "@/features/products/utils/process-status";
import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import { cn } from "@/lib/utils";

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
  const { product, isLoading } = useProductDetail(productId);
  const { isSaved, isPending: isSavePending, toggle: toggleSave } = useSavedItem(
    "OWNER_PRODUCT",
    productId ?? 0,
    productId ? `/products/${productId}` : "/",
  );

  const title =
    product?.title ?? item?.title.replace(/^\[seed-landing\]\s*/, "") ?? "";
  const coverImage =
    product?.images[0]?.url ??
    (item ? resolveMapMarkerCoverUrl(item.coverImage, item.kind) : null);
  const location =
    product?.locationLabel ||
    [
      product?.cityName ?? item?.cityName,
      product?.provinceName ?? item?.provinceName,
    ]
      .filter(Boolean)
      .join("، ") ||
    item?.locationLabel ||
    "موقعیت ثبت‌شده";
  const priceLabel =
    product?.discountedPriceLabel ??
    product?.priceLabel ??
    (item ? formatMapPrice(item.price) : null);
  const originalPriceLabel =
    product?.discountedPriceLabel && product.priceLabel
      ? product.priceLabel
      : null;
  const googleUrl = item
    ? buildGoogleMapsDirectionsUrl(
        { latitude: item.latitude, longitude: item.longitude },
        userLocation,
      )
    : "#";
  const href = item?.href ?? (productId ? `/products/${productId}` : "#");
  const description = product?.description?.trim() || null;
  const weightLabel = product?.weightLabel ?? item?.weightLabel ?? null;
  const weightUnit = product?.weightUnit ?? item?.weightUnit ?? null;
  const processStatus = product?.processStatus ?? item?.processStatus ?? null;
  const processStatusLabel =
    (processStatus ? getProcessStatusDisplayLabel(processStatus) : null) ??
    item?.processStatusLabel ??
    null;
  const hasWeightMeta = Boolean(weightLabel || weightUnit);
  const hasProcessStatus = Boolean(processStatus && processStatusLabel);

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
            className="pointer-events-auto w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_16px_60px_rgba(0,0,0,0.15)]"
          >
            <div className="relative h-44 w-full overflow-hidden">
              <ListingImage
                kind={item.kind}
                src={
                  coverImage ??
                  resolveMapMarkerCoverUrl(item.coverImage, item.kind)
                }
                alt={title}
                fill
                className="object-cover"
                sizes="(max-width: 448px) 100vw, 448px"
                unoptimized
              />
              <button
                type="button"
                onClick={onClose}
                className="absolute left-3 top-3 rounded-lg border border-gray-200 bg-white/90 p-2 text-gray-600 backdrop-blur"
                aria-label="بستن"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="inset-x-0 bottom-0 px-4 pb-3">
              <h3 className="line-clamp-2 text-base font-black leading-7 text-gray-900">
                {title}
              </h3>
              <p className="mt-0.5 inline-flex max-w-full items-center gap-1 text-xs text-gray-500">
                <MapPinned className="size-3.5 shrink-0 text-primary" />
                <span className="truncate">{location}</span>
              </p>
              {(hasWeightMeta || hasProcessStatus) && (
                <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                  {hasWeightMeta && (
                    <span className="text-[11px] font-semibold text-gray-700">
                      {weightLabel} {weightUnit}
                    </span>
                  )}
                  {hasWeightMeta && hasProcessStatus && (
                    <span className="text-[10px] text-gray-300">|</span>
                  )}
                  {hasProcessStatus && processStatus && processStatusLabel && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${processStatusBadgeClass(processStatus)}`}
                    >
                      {processStatusLabel}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-3 px-4 pb-4 ">
              {isLoading ? (
                <div className="space-y-2">
                  <div className="h-7 w-40 animate-pulse rounded-md bg-gray-100" />
                  <div className="h-4 w-full animate-pulse rounded-md bg-gray-100" />
                  <div className="h-4 w-2/3 animate-pulse rounded-md bg-gray-100" />
                </div>
              ) : (
                <>
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      {product?.isNegotiable ? (
                        <p className="text-base font-bold text-gray-500">
                          توافقی
                        </p>
                      ) : priceLabel ? (
                        <p
                          className={cn(
                            "text-xl font-black tracking-tight",
                            product?.discountPercent
                              ? "text-red-600"
                              : "text-primary",
                          )}
                        >
                          {priceLabel}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-400">قیمت اعلام نشده</p>
                      )}
                      {!product?.isNegotiable && originalPriceLabel ? (
                        <p className="mt-0.5 text-xs text-gray-400 line-through">
                          {originalPriceLabel}
                        </p>
                      ) : null}
                    </div>
                    {product?.discountPercent ? (
                      <span className="rounded-md bg-red-500 px-2 py-1 text-[11px] font-black text-white tabular-nums">
                        {product.discountPercent.toLocaleString("fa-IR")}٪
                      </span>
                    ) : null}
                  </div>
                </>
              )}

              {routeMeta ? (
                <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/8 px-3 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                    <Route className="size-3.5" />
                    مسیر آماده
                  </span>
                  <span className="tabular-nums text-gray-600">
                    {routeMeta.distanceKm.toFixed(1)} کیلومتر ·{" "}
                    {Math.max(1, Math.round(routeMeta.durationMin))} دقیقه
                  </span>
                </div>
              ) : null}

              {/* actions swiper */}
              <div className="-mx-4 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <div className="flex w-max gap-2 pb-0.5">
                  {/* phone */}
                  {product?.phone && (
                    <a
                      href={`tel:${product.phone}`}
                      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-4 text-[13px] font-semibold text-gray-700"
                    >
                      <Phone className="size-3.5 text-primary" />
                      تماس
                    </a>
                  )}
                  {/* see detail */}
                  <Link
                    href={href}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-[13px] font-black text-primary-foreground"
                  >
                    مشاهده جزئیات
                  </Link>
                  {/* save */}
                  {productId && (
                    <button
                      type="button"
                      disabled={isSavePending}
                      onClick={toggleSave}
                      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-4 text-[13px] font-semibold text-gray-700 disabled:opacity-60"
                    >
                      <Bookmark
                        className={`size-3.5 ${isSaved ? "fill-primary text-primary" : "text-gray-400"}`}
                      />
                      {isSaved ? "ذخیره‌شده" : "ذخیره"}
                    </button>
                  )}
                  {/* route */}
                  <button
                    type="button"
                    disabled={isRouting}
                    onClick={routeMeta ? onClearRoute : onNavigate}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-4 text-[13px] font-semibold text-gray-700 disabled:opacity-60"
                  >
                    <Navigation className="size-3.5 text-primary" />
                    {isRouting ? "مسیریابی…" : routeMeta ? "پاک‌کردن مسیر" : "مسیریابی"}
                  </button>
                  {/* google maps */}
                  <a
                    href={googleUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-4 text-[13px] font-bold text-gray-700"
                  >
                    <ExternalLink className="size-3.5 text-gray-400" />
                    Google Maps
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
};
