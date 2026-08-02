"use client";

import type { ReactNode } from "react";
import { TrendingUp } from "lucide-react";

import { PROMOTION_TIER } from "@/lib/listing-promotion";
import { cn } from "@/lib/utils";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";
import type { AdDetail } from "@/features/ads/api/ad-detail.types";
import { ListingDetailCodeBadge } from "@/features/listing-detail/components/listing-detail-code-badge.view";
import { SellerBadgeChips } from "@/features/listing-detail/components/seller-badge-chips.view";
import { ListingAttributeSpecsGrid } from "@/features/category/components/listing-attribute-specs-grid.view";

const MS_DAY = 24 * 60 * 60 * 1000;

function shouldShowUpgradeText(ad: AdDetail) {
  const tier = ad.promotionTier;
  if (!tier || tier === PROMOTION_TIER.NONE) return false;
  if (tier !== PROMOTION_TIER.UPGRADE && tier !== PROMOTION_TIER.QUICK_SALE) return false;
  if (!ad.publishedAt) return tier === PROMOTION_TIER.UPGRADE;
  return Date.now() - new Date(ad.publishedAt).getTime() <= MS_DAY;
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

type AdDetailInfoProps = {
  ad: AdDetail;
};

export const AdDetailInfo = ({ ad }: AdDetailInfoProps) => {
  const displayTime = ad.publishedAt ?? ad.createdAt;
  const showUpgradeText = shouldShowUpgradeText(ad);
  const relativeTime =
    displayTime && shouldShowListingTime(displayTime)
      ? formatRelativeListingTime(displayTime)
      : null;
  const isFresh = relativeTime === "همین الان";

  const priceValue = ad.isNegotiable ? (
    <span className="text-gray-500">توافقی</span>
  ) : ad.discountPercent != null && ad.discountPercent > 0 && ad.discountedPriceLabel ? (
    <span className="flex flex-col items-end gap-1">
      <span className="text-xs text-gray-400 line-through tabular-nums" dir="ltr">
        {ad.priceLabel} تومان
      </span>
      <span className="inline-flex items-center gap-1.5 text-red-600">
        <span className="tabular-nums" dir="ltr">
          {ad.discountedPriceLabel} تومان
        </span>
        <span className="rounded-md bg-red-50 px-1.5 py-0.5 text-[11px] font-bold text-red-600 tabular-nums" dir="ltr">
          {ad.discountPercent.toLocaleString("fa-IR")}٪
        </span>
      </span>
    </span>
  ) : ad.priceLabel ? (
    <span className="text-emerald-600 tabular-nums" dir="ltr">
      {ad.priceLabel} تومان
    </span>
  ) : (
    <span className="text-gray-500">توافقی</span>
  );

  return (
    <section className="px-2">
      <div className="mt-3 flex w-full items-center justify-between gap-3 border-b pb-3 text-base font-bold text-neutral-800">
        {ad.categoryName ? <span className="font-normal">{ad.categoryName}</span> : <span />}
        <ListingDetailCodeBadge label="کد آگهی" code={ad.id} />
      </div>

      <div className="mt-4 flex flex-col gap-2 px-1">
        <h1 className="mb-1 text-lg font-bold leading-8 text-gray-900">{ad.title}</h1>
        <SellerBadgeChips badges={ad.sellerBadges} size="md" className="mb-1" />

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
            {ad.locationLabel}
          </span>
        </div>
      </div>

      <div className="mt-2 px-1">
        <SpecRow label="نوع آگهی" value={ad.listingTypeLabel} valueClassName="text-emerald-700" />
        <SpecRow label="قیمت" value={priceValue} />
        <SpecRow
          label="قابل معاوضه"
          value={ad.isExchangeable ? "بله" : "خیر"}
          valueClassName={ad.isExchangeable ? "text-emerald-700" : "text-gray-500"}
        />
      </div>

      <ListingAttributeSpecsGrid title={ad.attributeGridTitle} rows={ad.attributeRows} />
    </section>
  );
};
