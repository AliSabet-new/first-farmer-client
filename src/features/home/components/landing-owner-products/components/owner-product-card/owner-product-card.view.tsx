"use client";

import { ChevronLeft, Play } from "lucide-react";
import { Image } from "@/components/app-image";
import Link from "next/link";

import {
  formatRelativeItemTime,
  shouldShowRelativeItemTime,
} from "@/lib/format-relative-time";
import { productProcessStatusBadgeClass } from "@/features/products/utils/product-process-status-display";
import { cn } from "@/lib/utils";

import type { OwnerProductCardProps } from "@/features/home/components/landing-owner-products/components/owner-product-card/types";

const OWNER_PRODUCT_IMAGE_SIZES = "88px";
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
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 transition active:scale-[0.99]"
      dir="rtl"
    >
      <div className="flex items-stretch gap-3">
        <div className="relative w-34 h-28 shrink-0 overflow-hidden rounded-xl bg-muted">
          <Image
            src={item.coverImageUrl}
            alt={item.title}
            fill
            sizes={OWNER_PRODUCT_IMAGE_SIZES}
            priority={priority}
            className="object-cover"
          />
          {item.hasVideo ? (
            <span className="absolute bottom-1.5 left-1.5 z-10 flex size-5 items-center justify-center rounded-md bg-black/55">
              <Play size={10} className="fill-white text-white" />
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
                productProcessStatusBadgeClass({
                  processStatus: item.processStatus,
                  publishedAt: item.publishedAt,
                }),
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
              <span
                className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: ACCENT }}
              >
                {item.discountPercent!.toLocaleString("fa-IR")}٪
              </span>
              <span className="text-[13px] text-gray-400 line-through tabular-nums">
                {item.priceLabel}
              </span>
              <span className="text-[15px] font-extrabold text-slate-900 tabular-nums">
                {item.discountedPriceLabel}
                <span className="mr-0.5 text-[11px] font-medium text-slate-700">
                  تومان
                </span>
              </span>
            </div>
          ) : item.priceLabel ? (
            <p className="text-[15px] font-extrabold text-slate-900 tabular-nums">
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
