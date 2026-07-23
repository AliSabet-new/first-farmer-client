import { Zap } from "lucide-react";

import { getPromotionBadgeTone, promotionBadgeClassName, PROMOTION_TIER } from "@/lib/listing-promotion";
import { cn } from "@/lib/utils";

type PromotionListingBadgeProps = {
  promotionTier?: number | null;
  promotionBadgeLabel?: string | null;
  promotionDiscountPercent?: number | null;
  className?: string;
};

export const PromotionListingBadge = ({
  promotionTier,
  promotionBadgeLabel,
  promotionDiscountPercent,
  className,
}: PromotionListingBadgeProps) => {
  const tier = promotionTier ?? PROMOTION_TIER.NONE;
  const badgeTone = promotionBadgeLabel ? getPromotionBadgeTone(tier) : null;
  const hasDiscount =
    promotionDiscountPercent != null &&
    promotionDiscountPercent > 0 &&
    tier === PROMOTION_TIER.DISCOUNT;

  if (!promotionBadgeLabel && !hasDiscount) return null;

  return (
    <>
      {hasDiscount ? (
        <span
          className={cn(
            "absolute bottom-1.5 right-1.5 z-10 rounded-md bg-red-500 px-1.5 py-0.5 text-[9px] font-bold text-white shadow",
            className,
          )}
        >
          {promotionDiscountPercent}%
        </span>
      ) : null}
      {promotionBadgeLabel &&
      badgeTone &&
      tier !== PROMOTION_TIER.DISCOUNT &&
      tier !== PROMOTION_TIER.UPGRADE ? (
        <div
          className={cn(
            "absolute right-1.5 top-1.5 z-10 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-bold",
            promotionBadgeClassName(badgeTone),
            className,
          )}
        >
          {tier === PROMOTION_TIER.QUICK_SALE ? <Zap size={10} /> : null}
          {promotionBadgeLabel}
        </div>
      ) : null}
    </>
  );
};
