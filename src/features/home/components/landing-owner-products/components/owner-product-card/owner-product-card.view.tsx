"use client";

import { ChevronLeft } from "lucide-react";
import { ListingImage } from "@/components/app-image";
import Link from "next/link";

import { ListingVideoPlayBadge } from "@/features/listing-detail/components/listing-video-play-badge.view";
import {
  formatRelativeItemTime,
  shouldShowRelativeItemTime,
} from "@/lib/format-relative-time";
import { productListingDates } from "@/features/products/utils/product-listing-expiry";
import { productProcessStatusBadgeClass } from "@/features/products/utils/product-process-status-display";
import { cn } from "@/lib/utils";

import type { OwnerProductCardProps } from "@/features/home/components/landing-owner-products/components/owner-product-card/types";

const OWNER_PRODUCT_IMAGE_SIZES = "136px";
const OWNER_PRODUCT_IMAGE_QUALITY = 60;
const ACCENT = "#00b14f";

export const OwnerProductCard = ({
  item,
  priority = false,
}: OwnerProductCardProps) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const weightText =
    item.weightLabel && item.weightUnit
      ? `${item.weightLabel} ${item.weightUnit}`
      : item.weightLabel;
  const subtitle =
    item.cityName ||
    (shouldShowRelativeItemTime(item.publishedAt)
      ? formatRelativeItemTime(item.publishedAt)
      : null);

  return (
    <Link
      href={`/products/${item.id}`}
      className="flex  h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 transition active:scale-[0.99] shadow-md"
      dir="rtl"
    >
      <div className="flex items-stretch gap-3">
        <div className="relative w-34 h-28 shrink-0 overflow-hidden rounded-xl bg-muted">
          <ListingImage
            kind="product"
            src={item.coverImageUrl}
            alt={item.title}
            fill
            sizes={OWNER_PRODUCT_IMAGE_SIZES}
            quality={OWNER_PRODUCT_IMAGE_QUALITY}
            priority={priority}
            className="object-cover"
          />
          {item.hasVideo ? (
            <span className="absolute bottom-1.5 left-1.5 z-10">
              <ListingVideoPlayBadge size="sm" />
            </span>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5 text-right">
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-slate-900">
              {item.title}
            </h3>
            {subtitle ? (
              <p className="mt-1 truncate text-[12px] text-gray-500">{subtitle}</p>
            ) : null}
          </div>

          {item.processStatusLabel ? (
            <span
              className={cn(
                "mt-2  truncate rounded-full px-1.5 py-0.5 text-[10px] font-semibold w-fit",
                productProcessStatusBadgeClass(productListingDates(item)),
              )}
            >
              {item.processStatusLabel}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3 border-t border-gray-100 pt-3">
        <div className="min-w-0 flex-1 text-right">
          {weightText ? (
            <p className="mb-1.5 text-[13px] font-medium text-slate-700">
              موجودی: {weightText}
            </p>
          ) : null}

          {item.isNegotiable ? (
            <p className="text-[15px] font-bold text-slate-900">توافقی</p>
          ) : hasDiscount ? (
            <div className="flex flex-wrap items-center justify-start gap-1.5">
              <span className="inline-flex items-center rounded-md bg-red-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
                {item.discountPercent!.toLocaleString("fa-IR")}٪
              </span>
              <span className="text-[13px] text-gray-400 line-through">
                {item.priceLabel}
              </span>
              <span className="text-[15px] font-extrabold text-red-600">
                {item.discountedPriceLabel}
                <span className="mr-0.5 text-[11px] font-medium text-slate-700">
                  تومان
                </span>
              </span>
            </div>
          ) : item.priceLabel ? (
            <p className="text-[15px] font-extrabold text-primary ">
              {item.priceLabel}
              <span className="mr-0.5 text-[11px] font-medium text-slate-700">
                تومان
              </span>
            </p>
          ) : (
            <p className="text-[15px] font-bold text-slate-900">توافقی</p>
          )}
        </div>

        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-white"
          style={{ borderColor: ACCENT, color: ACCENT }}
          aria-hidden
        >
          <ChevronLeft size={18} strokeWidth={2} />
        </span>
      </div>
    </Link>
  );
};
