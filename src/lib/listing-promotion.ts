export const PROMOTION_TIER = {
  NONE: 0,
  UPGRADE: 1,
  DISCOUNT: 2,
  QUICK_SALE: 3,
  SPECIAL_SALE: 4,
} as const;

export function isPromotionUntilActive(
  until?: string | Date | null,
  now = Date.now(),
): boolean {
  if (!until) return false;
  const time = until instanceof Date ? until.getTime() : new Date(until).getTime();
  return Number.isFinite(time) && time > now;
}

/** Upgrade label is active only while promotionUntil is in the future — not via publishedAt bump. */
export function shouldShowUpgradedLabel(
  tier?: number | null,
  until?: string | Date | null,
  now = Date.now(),
): boolean {
  return tier === PROMOTION_TIER.UPGRADE && isPromotionUntilActive(until, now);
}

export type PromotionBadgeTone = "upgrade" | "discount" | "quick" | "special";

export const getPromotionBadgeTone = (tier?: number | null): PromotionBadgeTone | null => {
  switch (tier) {
    case PROMOTION_TIER.QUICK_SALE:
      return "quick";
    case PROMOTION_TIER.SPECIAL_SALE:
      return "special";
    case PROMOTION_TIER.DISCOUNT:
      return "discount";
    case PROMOTION_TIER.UPGRADE:
      return "upgrade";
    default:
      return null;
  }
};

export const promotionBadgeClassName = (tone: PromotionBadgeTone): string => {
  switch (tone) {
    case "quick":
      return "bg-red-500 text-white";
    case "special":
      return "bg-purple-100 text-purple-700";
    case "discount":
      return "bg-blue-100 text-blue-700";
    default:
      return "bg-green-100 text-green-700";
  }
};
