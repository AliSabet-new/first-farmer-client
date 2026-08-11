"use client";

import type { ReactNode } from "react";
import { TrendingUp } from "lucide-react";

import { PROMOTION_TIER } from "@/lib/listing-promotion";
import { cn } from "@/lib/utils";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";

import type { ProductDetail } from "@/features/products/api/product-detail.types";
import { ListingDetailCodeBadge } from "@/features/listing-detail/components/listing-detail-code-badge.view";
import { SellerBadgeChips } from "@/features/listing-detail/components/seller-badge-chips.view";
import { ListingAttributeSpecsGrid } from "@/features/category/components/listing-attribute-specs-grid.view";
import {
  productProcessStatusToneClass,
} from "@/features/products/utils/product-process-status-display";

const MS_DAY = 24 * 60 * 60 * 1000;

function formatDisplayDate(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("fa-IR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function shouldShowUpgradeText(product: ProductDetail) {
  const tier = product.promotionTier;
  if (tier !== PROMOTION_TIER.UPGRADE) return false;
  if (!product.publishedAt) return true;
  return Date.now() - new Date(product.publishedAt).getTime() <= MS_DAY;
}

const SpecRow = ({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: ReactNode;
  valueClassName?: string;
}) => {
  if (value == null || value === "") return null;

  return (
    <div className="mb-2 flex w-full items-center justify-between border-b pb-2">
      <span className="text-xs font-bold text-gray-700">{label}</span>
      <span className={cn("text-[13.5px] font-semibold text-gray-900", valueClassName)}>{value}</span>
    </div>
  );
};

type ProductDetailInfoProps = {
  product: ProductDetail;
};

export const ProductDetailInfo = ({ product }: ProductDetailInfoProps) => {
  const displayTime = product.publishedAt ?? product.createdAt;
  const showUpgradeText = shouldShowUpgradeText(product);
  const relativeTime =
    displayTime && shouldShowListingTime(displayTime)
      ? formatRelativeListingTime(displayTime)
      : null;
  const isFresh = relativeTime === "همین الان";

  const priceValue = product.isNegotiable ? (
    <span className="text-gray-500">توافقی</span>
  ) : product.discountPercent != null &&
    product.discountPercent > 0 &&
    product.discountedPriceLabel ? (
    <span className="flex flex-col items-end gap-1">
      <span className="text-[13px] text-gray-400 line-through tabular-nums" dir="ltr">
        {product.priceLabel} تومان
      </span>
      <span className="inline-flex items-center gap-1.5 text-gray-900">
        <span className="tabular-nums" dir="ltr">
          {product.discountedPriceLabel} تومان
        </span>
        <span className="rounded-md bg-red-50 px-1.5 py-0.5 text-[11px] font-bold text-red-600 tabular-nums" dir="ltr">
          {product.discountPercent.toLocaleString("fa-IR")}٪
        </span>
      </span>
    </span>
  ) : product.priceLabel ? (
    <span className="text-gray-900 tabular-nums" dir="ltr">
      {product.priceLabel} تومان
    </span>
  ) : (
    <span className="text-gray-500">توافقی</span>
  );

  const weightValue =
    product.weightLabel && product.weightUnit ? `${product.weightLabel} ${product.weightUnit}` : null;

  return (
    <section className="px-2">
      <div className="mt-3 flex w-full items-center justify-between gap-3 border-b pb-3 text-base font-bold text-neutral-800">
        {product.categoryName ? <span className="font-normal">{product.categoryName}</span> : <span />}
        <ListingDetailCodeBadge label="کد محصول" code={product.id} />
      </div>

      <div className="mt-4 flex flex-col gap-2 px-1">
        <h1 className="mb-1 text-lg font-bold leading-8 text-gray-900">{product.title}</h1>
        {!product.sellerBusiness ? (
          <SellerBadgeChips badges={product.sellerBadges} size="md" className="mb-1" />
        ) : null}

        <div className="flex w-full flex-col gap-2 border-b pb-2">
          <span className="flex flex-wrap items-center gap-1 text-xs text-gray-600">
            {showUpgradeText ? (
              <>
                <span className="inline-flex items-center gap-1 font-semibold text-red-600">
                  <TrendingUp size={15} />
                  ارتقاء یافته
                </span>
                {" در "}
              </>
            ) : relativeTime ? (
              <>
                <span className={cn("font-bold", isFresh ? "font-semibold text-rose-600" : "text-gray-700")}>
                  {relativeTime}
                </span>
                {" در "}
              </>
            ) : null}
            {product.locationLabel}
          </span>
        </div>
      </div>

      <div className="mt-2 px-1">
        <SpecRow label="قیمت" value={priceValue} />
        <SpecRow label="موجودی" value={weightValue} />
        <SpecRow
          label="وضعیت محصول"
          value={product.processStatusLabel}
          valueClassName={productProcessStatusToneClass({
            processStatus: product.processStatus,
            harvestedAt: product.harvestedAt,
            publishedAt: product.publishedAt,
            createdAt: product.createdAt,
            preSaleDays: product.preSaleDays,
          })}
        />
        {product.processStatusExpired ? (
          <div className="mb-3 w-full rounded-lg border border-red-200 bg-gradient-to-r from-red-50 to-rose-50 p-4 shadow-sm">
            <p className="text-center text-xs font-semibold text-red-800">
              برای استعلام قیمت و موجودی با فروشنده تماس بگیرید
            </p>
          </div>
        ) : null}
        <SpecRow label="تاریخ کاشت" value={formatDisplayDate(product.plantedAt)} />
        <SpecRow label="تاریخ برداشت" value={formatDisplayDate(product.harvestedAt)} />
        <SpecRow
          label="قابل معاوضه"
          value={product.isExchangeable ? "بله" : "خیر"}
          valueClassName={product.isExchangeable ? "text-emerald-700" : "text-gray-500"}
        />
      </div>

      <div className="px-1">
        <ListingAttributeSpecsGrid title={product.attributeGridTitle} rows={product.attributeRows} />
      </div>
    </section>
  );
};
