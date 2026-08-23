export type ListingApprovalStatus = "APPROVED" | "PENDING" | "REJECTED";
export type ListingActiveStatus = "ACTIVE" | "INACTIVE";

export type MyListingApiItem = {
  id: number;
  title: string | null;
  price: string | null;
  weight?: string | null;
  weightUnit?: string | null;
  isFixedPrice: boolean;
  isNegotiable?: boolean;
  coverImage: string | null;
  cityName: string | null;
  provinceName: string | null;
  locationLabel: string | null;
  categoryName: string | null;
  status: ListingActiveStatus;
  approvalStatus: ListingApprovalStatus;
  approvalRejectReason?: string | null;
  publishedAt: string | null;
  createdAt: string;
  promotionTier?: number | null;
  promotionBadgeLabel?: string | null;
  /** Past platform show-time from listing_expiry settings */
  isExpired?: boolean;
  expiresAt?: string | null;
};

export type MyListingPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type MyListingsApiResponse = {
  status: string;
  message: string;
  data: {
    data: MyListingApiItem[];
    pagination: MyListingPagination;
  };
};

export type MyListingItem = {
  id: number;
  title: string;
  coverImageUrl: string;
  locationLabel: string | null;
  categoryName: string | null;
  priceLabel: string | null;
  weightLabel: string | null;
  status: ListingActiveStatus;
  approvalStatus: ListingApprovalStatus;
  approvalRejectReason?: string | null;
  approvalLabel: string;
  approvalTone: "success" | "warning" | "danger" | "muted";
  activeLabel: string;
  activeTone: "success" | "warning" | "danger" | "muted";
  statusLabel: string;
  statusTone: "success" | "warning" | "danger" | "muted";
  publishedAt: string | null;
  createdAt: string;
  isExpired: boolean;
  expiresAt: string | null;
};

export type ProfileListingKind = "products" | "ads";
