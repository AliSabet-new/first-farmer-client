import type { AdDetailApiItem } from "@/features/ads/api/ad-detail.types";
import type { ProductDetailApiItem } from "@/features/products/api/product-detail.types";
import type {
  ListingActiveStatus,
  ListingApprovalStatus,
} from "@/features/profile/listings/profile-listings.types";

export type MyProductDetailApiItem = ProductDetailApiItem & {
  orderCode: string;
  status: ListingActiveStatus;
  approvalStatus: ListingApprovalStatus;
  approvalRejectReason?: string | null;
  provinceId?: number | null;
  isExpired?: boolean;
  expiresAt?: string | null;
  archivedAt?: string | null;
};

export type MyAdDetailApiItem = AdDetailApiItem & {
  orderCode: string;
  status: ListingActiveStatus;
  approvalStatus: ListingApprovalStatus;
  approvalRejectReason?: string | null;
  provinceId: number | null;
  isExpired?: boolean;
  expiresAt?: string | null;
  archivedAt?: string | null;
};

export type ListingManageMedia = {
  id: number;
  url: string;
  mediaKind: "IMAGE" | "VIDEO";
};

export type ListingManageDetail = {
  id: number;
  title: string;
  description: string | null;
  orderCode: string | null;
  status: ListingActiveStatus;
  approvalStatus: ListingApprovalStatus;
  approvalRejectReason?: string | null;
  approvalLabel: string;
  approvalTone: "success" | "warning" | "danger" | "muted";
  activeLabel: string;
  activeTone: "success" | "warning" | "danger" | "muted";
  statusLabel: string;
  statusTone: "success" | "warning" | "danger" | "muted";
  canToggleVisibility: boolean;
  publishPending: boolean;
  locationLabel: string | null;
  categoryName: string | null;
  priceLabel: string;
  weightLabel: string | null;
  viewCount: number;
  promotionTier: number;
  promotionBadgeLabel: string | null;
  promotionUntil: string | null;
  media: ListingManageMedia[];
  publicHref: string;
  canUpgrade: boolean;
  canViewPublic: boolean;
  viewPublicDisabledReason: string | null;
  isExpired: boolean;
  expiresAt: string | null;
  isArchived: boolean;
  canEdit: boolean;
  canRenew: boolean;
  canArchive: boolean;
  canUnarchive: boolean;
};

export type ListingPromotionEntity =
  | "OWNER_PRODUCT"
  | "CLASSIFIED"
  | "BUSINESS"
  | "EQUIPMENT_OFFERING";

export type ListingPromotionType = "UPGRADE" | "DISCOUNT" | "QUICK_SALE" | "SPECIAL_SALE";

export type PromotionFeeQuote = {
  amount: number;
  listAmount: number | null;
  savings: number;
  hasDiscount?: boolean;
  discountPercent?: number | null;
};

export type PromotionPackageFee = PromotionFeeQuote & {
  days: number;
};

export type PromotionEntityFees = {
  upgrade: PromotionFeeQuote;
  discount: PromotionFeeQuote;
  quickSale: PromotionFeeQuote;
  specialSalePerDay: PromotionFeeQuote;
  specialSalePackages: PromotionPackageFee[];
};

export type PromotionFeesData = {
  currency: string;
  classified: PromotionEntityFees;
  ownerProduct: PromotionEntityFees;
  business: PromotionEntityFees;
  equipmentOffering: PromotionEntityFees;
};
