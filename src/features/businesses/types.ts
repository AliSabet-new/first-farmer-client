export type SupplierApplicationStatus =
  | "DRAFT"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CHANGES_REQUESTED";
export type SupplierApplicationCategory = "SUPPLIER" | "DRONE" | "COMBINE";
export type BusinessKind = "PRODUCT" | "INPUTS" | "EQUIPMENT";
export type SupplierRole =
  | "FARMER"
  | "TRADER"
  | "WHOLESALE"
  | "TRADING_COMPANY"
  | "DISTRIBUTOR"
  | "BROKER"
  | "EXPORTER"
  | "IMPORTER"
  | "COLD_STORAGE"
  | "SORTING"
  | "MARKET_STALL"
  | "PROCESSING_PLANT"
  | "AGRICULTURAL_COOPERATIVE"
  | "OTHER";
export type BusinessProfileStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";
export type ProductOfferStatus = "ACTIVE" | "INACTIVE";
export type MarketplaceRequestVisibility = "OPEN_BID" | "DIRECT" | "OPEN";
export type MarketplaceRequestStatus =
  | "PENDING_ADMIN"
  | "OPEN"
  | "ORDERED"
  | "CLOSED"
  | "CANCELLED"
  | "EXPIRED"
  | "FULFILLED";

export type MarketplaceRequestApprovalStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";
export type MarketplacePromotionTier = "NORMAL" | "QUICK" | "PINNED";
export type MarketplaceProposalStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN";
export type MarketplaceRequestDeliveryMode =
  | "FLEXIBLE"
  | "URGENT"
  | "WITHIN_WEEK"
  | "WITHIN_MONTH"
  | "EXACT_DATE";
export type SupplyDeliveryKind =
  | "SELLER_DELIVERS"
  | "BUYER_PICKUP"
  | "FREIGHT"
  | "TERMINAL"
  | "WAREHOUSE"
  | "COURIER"
  | "NEGOTIABLE";
export type MarketplaceRequestPricePreference =
  | "HAS_PRICE"
  | "NEGOTIABLE"
  | "AWAITING_SUPPLIER";
export type PriceUnit =
  | "KG"
  | "TON"
  | "LITER"
  | "UNIT"
  | "BOX"
  | "BUNCH"
  | "BASKET"
  | "CARTON"
  | "METER";
export type SupplierCapacityUnit = "KG" | "TON";
export type SupplierCapacityPeriod = "DAY" | "WEEK" | "MONTH" | "YEAR";

export type ApiResponse<T> = {
  status: string;
  message: string;
  data: T;
};

export type ApiPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type PaginatedPayload<T> = {
  data: T[];
  pagination: ApiPagination;
};

export type PaginatedResponse<T> = ApiResponse<PaginatedPayload<T>>;

export type SupplierDocument = {
  path: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
  url?: string;
};

export type BusinessKindPayload = {
  schemaVersion?: 1;
  roles?: string[];
  activityCategories?: string[];
  transactionTypes?: string[];
  cooperationTypes?: string[];
  paymentTerms?: string[];
  coverageProvinceIds?: number[];
  coverageNationwide?: boolean;
  coverageExport?: boolean;
  coverageNotes?: string | null;
  capacityAmount?: number | null;
  capacityUnit?: string | null;
  capacityPeriod?: string | null;
  yearsOfExperience?: number | null;
  interestTags?: string[];
  /** SERVICE applications */
  categories?: string[];
  defaultServiceRadiusKm?: number | null;
  presenceSharingEnabled?: boolean;
  specialtyPayload?: Record<string, unknown>;
  identity?: {
    nationalId?: string;
    fatherName?: string;
    referralCode?: string | null;
  };
};

export type SupplierApplication = {
  id: number;
  userId: number;
  status: SupplierApplicationStatus;
  kind?: BusinessKind | "SERVICE";
  kindPayload?: BusinessKindPayload | null;
  applicationCategory?: SupplierApplicationCategory;
  displayName: string;
  description?: string | null;
  /** OTP-verified account phone (admin detail). */
  userPhone?: string | null;
  contactPhone: string;
  contactEmail?: string | null;
  websiteUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  whatsappPhone?: string | null;
  address?: string | null;
  addressLine?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  serviceRadiusKm?: number | string | null;
  operatingHours?: string | null;
  offeredServices?: string[];
  yearsOfExperience?: number | null;
  licensesNotes?: string | null;
  insuranceNotes?: string | null;
  equipmentCapabilities?: Array<"DRONE" | "COMBINE">;
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  coverageNotes?: string | null;
  coverageProvinceIds?: number[];
  coverageNationwide?: boolean;
  coverageExport?: boolean;
  interestTags?: string[];
  supplierRoles?: string[];
  activityScopes?: string[];
  transactionTypes?: string[];
  cooperationTypes?: string[];
  paymentTerms?: string[];
  documents: SupplierDocument[];
  logoPath?: string | null;
  coverPath?: string | null;
  galleryPaths?: string[];
  media?: {
    logoUrl?: string | null;
    coverUrl?: string | null;
    gallery?: Array<{ path: string; url: string }>;
    galleryUrls?: string[];
    video?: {
      publicId: string;
      title?: string | null;
      status?: string;
      playerUrl?: string | null;
      hlsUrl?: string | null;
      mp4Url?: string | null;
      thumbnailUrl?: string | null;
      durationSec?: number | null;
    } | null;
    videoPublicId?: string | null;
  };
  video?: {
    publicId: string;
    title?: string | null;
    status?: string;
    playerUrl?: string | null;
    hlsUrl?: string | null;
    mp4Url?: string | null;
    thumbnailUrl?: string | null;
    durationSec?: number | null;
  } | null;
  videoPublicId?: string | null;
  rejectReason?: string | null;
  reviewedAt?: string | null;
  /** Parent business profile id (goods applications). */
  businessId?: number | null;
  /** Service provider profile id (service applications). */
  serviceProfileId?: number | null;
  /** Alias used by some payloads for either profile id. */
  businessProfileId?: number | null;
  createdAt: string;
  updatedAt: string;
};

export type CatalogProduct = {
  id: number;
  slug: string;
  name: string;
  description?: string | null;
  defaultUnit: PriceUnit;
};

export type ProductOffer = {
  id: number;
  businessId?: number;
  catalogProductId: number;
  catalogProduct?: CatalogProduct;
  title?: string | null;
  description?: string | null;
  price: string | number;
  unit: PriceUnit;
  quantityAvailable?: string | number | null;
  minOrderQty?: string | number | null;
  status?: ProductOfferStatus;
  createdAt?: string;
  updatedAt?: string;
};

export type BusinessProduct = {
  id: number;
  title: string | null;
  price?: string | number | null;
  isNegotiable?: boolean;
  coverImage?: string | null;
  cityName?: string | null;
  status?: "ACTIVE" | "INACTIVE";
  approvalStatus?: "APPROVED" | "PENDING" | "REJECTED";
  createdAt?: string;
  /** Catalog item from supplier_products vs legacy owner listing. */
  kind?: "SUPPLIER_CATALOG" | "OWNER_PRODUCT";
  priceOnRequest?: boolean;
  /** Optional starting price for supplier catalog («قیمت از»). */
  basePrice?: string | number | null;
  /** Percent discount 0–100 on basePrice (supplier catalog). */
  discount?: string | number | null;
  minOrderQty?: string | number | null;
  unit?: PriceUnit | string | null;
  priceUnit?: PriceUnit | string | null;
  minOrderUnit?: PriceUnit | string | null;
  capacityAmount?: string | number | null;
  capacityUnit?: SupplierCapacityUnit | string | null;
  capacityPeriod?: SupplierCapacityPeriod | string | null;
  specLine?: string | null;
  originRegion?: string | null;
  variety?: string | null;
  grade?: string | null;
  activityCategory?: string | null;
  brand?: string | null;
  packSize?: string | null;
  originCountry?: string | null;
  availabilityStatus?: "READY" | "INQUIRY" | "LIMITED" | string | null;
  averageScore?: number | null;
  hasBuyLink?: boolean;
};

export type SupplierCatalogListingCard = {
  id: number;
  businessId: number;
  title: string;
  unit?: PriceUnit | string | null;
  priceUnit?: PriceUnit | string | null;
  basePrice?: string | number | null;
  discount?: string | number | null;
  minOrderQty?: string | number | null;
  minOrderUnit?: PriceUnit | string | null;
  capacityAmount?: string | number | null;
  capacityUnit?: SupplierCapacityUnit | string | null;
  capacityPeriod?: SupplierCapacityPeriod | string | null;
  brand?: string | null;
  packSize?: string | null;
  activityCategory?: string | null;
  itemCondition?: string | null;
  originType?: string | null;
  specs?: Record<string, string> | null;
  availabilityStatus?: "READY" | "INQUIRY" | "LIMITED" | string | null;
  coverImage?: string | null;
  averageScore?: number | null;
  priceOnRequest?: boolean;
  kind: "SUPPLIER_CATALOG";
  hasBuyLink?: boolean;
};

/** Full owner/manage shape; public profile embeds {@link SupplierCatalogListingCard} only. */
export type SupplierCatalogProduct = SupplierCatalogListingCard & {
  description?: string | null;
  unit?: PriceUnit | string | null;
  priceUnit?: PriceUnit | string | null;
  basePrice?: string | number | null;
  discount?: string | number | null;
  minOrderQty?: string | number | null;
  minOrderUnit?: PriceUnit | string | null;
  capacityAmount?: string | number | null;
  capacityUnit?: SupplierCapacityUnit | string | null;
  capacityPeriod?: SupplierCapacityPeriod | string | null;
  kind?: "SUPPLIER_CATALOG";
  status?: string;
  approvalStatus?: "PENDING" | "APPROVED" | "REJECTED" | string;
  approvalRejectReason?: string | null;
  publishedAt?: string | null;
  category?: { id: number; name: string | null; slug: string | null } | null;
  variety?: string | null;
  grade?: string | null;
  originRegion?: string | null;
  seasonalityNotes?: string | null;
  packagingNotes?: string | null;
  moistureNotes?: string | null;
  activityCategory?: string | null;
  brand?: string | null;
  originType?: string | null;
  originCountry?: string | null;
  itemCondition?: string | null;
  packSize?: string | null;
  specs?: Record<string, string> | null;
};

export type BusinessType = {
  id: number;
  slug: string;
  name: string;
};

export type BusinessTrustStats = {
  reviewsCount: number;
  averageScore: number | null;
  completedOrders: number;
  totalViews: number;
};

export type BusinessProductReview = {
  id: number;
  score: number | null;
  body?: string | null;
  createdAt?: string;
  productId?: number;
  productTitle?: string | null;
  user?: {
    firstName?: string | null;
    lastName?: string | null;
    phone?: string | null;
  };
};

export type PromotionListingFields = {
  promotionTier?: number;
  promotionUntil?: string | null;
  promotionDiscountPercent?: number | null;
  promotionBadgeLabel?: string | null;
  promotionIsSpecialSale?: boolean;
  promotionIsQuickSale?: boolean;
  publishedAt?: string | null;
};

export type BusinessProfile = PromotionListingFields & {
  id: number;
  ownerUserId: number;
  name: string;
  slug: string;
  kind?: SupplierApplicationCategory;
  description?: string | null;
  logoPath?: string | null;
  logoUrl?: string | null;
  coverPath?: string | null;
  galleryPaths?: string[];
  media?: {
    logoUrl?: string | null;
    coverUrl?: string | null;
    displayLogoUrl?: string | null;
    ownerAvatarUrl?: string | null;
    gallery?: Array<{ path: string; url: string }>;
    galleryUrls?: string[];
    video?: {
      publicId: string;
      title?: string | null;
      status?: string;
      playerUrl?: string | null;
      hlsUrl?: string | null;
      mp4Url?: string | null;
      thumbnailUrl?: string | null;
      durationSec?: number | null;
    } | null;
    videoPublicId?: string | null;
    hasVideo?: boolean;
    imageCount?: number;
  };
  video?: BusinessProfile["media"] extends infer M
    ? M extends { video?: infer V }
      ? V
      : null
    : null;
  videoPublicId?: string | null;
  hasVideo?: boolean;
  contactPhone?: string | null;
  supportPhone?: string | null;
  listingMode?: "INQUIRY" | "BUY_LINK" | null;
  contactEmail?: string | null;
  websiteUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  whatsappPhone?: string | null;
  address?: string | null;
  addressLine?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  serviceRadiusKm?: number | null;
  operatingHours?: string | null;
  offeredServices?: string[];
  interestTags?: string[];
  activityCategories?: string[];
  yearsOfExperience?: number | null;
  licensesNotes?: string | null;
  insuranceNotes?: string | null;
  equipmentCapabilities?: Array<"DRONE" | "COMBINE">;
  applicationCategory?: SupplierApplicationCategory;
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  coverageNotes?: string | null;
  supplierRoles?: string[];
  activityScopes?: string[];
  transactionTypes?: string[];
  cooperationTypes?: string[];
  paymentTerms?: string[];
  specialtyProfile?: Record<string, unknown> | null;
  specialtyCompletedAt?: string | null;
  profileCompletionPercent?: number;
  /** Supplier trust: 1 = unverified, 2 = green, 3 = gold */
  trustLevel?: number | null;
  trustScore?: number | null;
  status: BusinessProfileStatus;
  createdAt: string;
  updatedAt?: string;
  publishedAt?: string | null;
  /** Last meaningful supplier activity (catalog / quote / profile). */
  lastActiveAt?: string | null;
  followersCount?: number;
  isFollowing?: boolean;
  productCount?: number;
  productsCount?: number;
  /** Listing titles that matched the current feed search (server-promoted). */
  matchedListingTitles?: string[];
  products?: BusinessProduct[];
  equipmentOfferings?: Array<
    PromotionListingFields & {
      id: number;
      equipmentKind: "DRONE" | "COMBINE";
      title: string;
      modes?: string[];
      priceRate?: string | number;
      pricingBasis?: string;
      cityName?: string | null;
      coverImage?: string | null;
      isAvailable?: boolean;
      status?: "ACTIVE" | "INACTIVE";
    }
  >;
  equipmentCount?: number;
  types?: BusinessType[];
  stats?: {
    reviewsCount?: number;
    averageScore?: number | null;
    completedOrders?: number;
    totalViews?: number;
    reviewCount?: number;
    orderCount?: number;
    viewCount?: number;
  };
  recentReviews?: BusinessProductReview[];
  owner?: {
    id: number;
    firstName?: string | null;
    lastName?: string | null;
    phone?: string | null;
    avatar?: string | null;
    isVerified?: boolean;
  };
  coworkers?: Array<{
    id: number;
    name: string;
    phone?: string | null;
    specialty?: string | null;
    description?: string | null;
    avatarPath?: string | null;
    avatarUrl?: string | null;
    displayOrder?: number;
  }>;
};

export type BusinessChildProfile = {
  businessId: number;
  status: "ACTIVE" | "INACTIVE";
  /** Admin deactivate reason — shown to owner while inactive. */
  statusReason?: string | null;
  name?: string | null;
  description?: string | null;
  logoPath?: string | null;
  logoUrl?: string | null;
  coverPath?: string | null;
  galleryPaths?: string[];
  videoPublicId?: string | null;
  media?: {
    logoUrl?: string | null;
    coverUrl?: string | null;
    gallery?: Array<{ path: string; url: string }>;
    galleryUrls?: string[];
    video?: BusinessProfile["media"] extends infer M
      ? M extends { video?: infer V }
        ? V
        : null
      : null;
    videoPublicId?: string | null;
  };
  roles?: string[];
  activityCategories?: string[];
  coverageProvinceIds?: number[];
  coverageNationwide?: boolean;
  coverageExport?: boolean;
  coverageNotes?: string | null;
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  locationLabel?: string | null;
  address?: string | null;
  addressLine?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  yearsOfExperience?: number | null;
  interestTags?: string[];
};

export type MyBusinessesResponse = {
  businesses: BusinessProfile[];
};

export type BusinessShell = {
  id: number;
  ownerUserId: number;
  slug: string;
  status: BusinessProfileStatus;
  /** Admin deactivate reason — shown to owner while suspended. */
  statusReason?: string | null;
  contactPhone?: string | null;
  supportPhone?: string | null;
  whatsappPhone?: string | null;
  websiteUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  locationLabel?: string | null;
  address?: string | null;
  addressLine?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  trustLevel?: number | null;
  trustScore?: number | null;
  listingMode?: "INQUIRY" | "BUY_LINK" | null;
  equipmentCapabilities?: Array<"DRONE" | "COMBINE">;
  applicationCategory?: SupplierApplicationCategory;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

/** SERVICE stack on GET /me/business — standalone service_profiles (Phase 0). */
export type ServiceBusinessHubProfile = BusinessChildProfile & {
  id?: number;
  serviceProfileId?: number;
  slug?: string | null;
  categories: Array<"DRONE" | "COMBINE" | "LAB" | string>;
  presenceSharingEnabled?: boolean;
  specialtyPayload?: Record<string, unknown>;
  defaultServiceRadiusKm?: number | null;
  trustLevel?: number;
  contactPhone?: string | null;
  whatsappPhone?: string | null;
  websiteUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  categoryMeta?: Array<{
    id: string;
    slug: string;
    labelFa: string;
    locationPolicy?: string;
    supportsLivePresence?: boolean;
  }>;
};

export type OwnedBusinessCard = BusinessShell & {
  name?: string | null;
  product?: { name: string; status: string; logoPath?: string | null } | null;
  inputs?: { name: string; status: string; logoPath?: string | null } | null;
  equipment?: { name: string; status: string; logoPath?: string | null } | null;
};

export type MyBusinessHub = {
  business: BusinessShell | null;
  product: BusinessChildProfile | null;
  inputs: BusinessChildProfile | null;
  equipment: BusinessChildProfile | null;
  service: ServiceBusinessHubProfile | null;
  businesses?: OwnedBusinessCard[];
};

export type MarketplaceRequest = {
  id: number;
  requesterUserId: number;
  kind: "PRODUCT" | "PRICE_INQUIRY" | "RFP";
  requestKind?: "RFP" | "PRICE_INQUIRY";
  businessKind?: BusinessKind;
  visibility: MarketplaceRequestVisibility;
  targetBusinessId?: number | null;
  targetBusiness?: {
    id: number;
    name: string;
    slug?: string;
  } | null;
  catalogProductId?: number | null;
  catalogProduct?: CatalogProduct;
  supplierProductId?: number | null;
  listingId?: number | null;
  supplierProduct?: {
    id: number;
    title: string;
    unit?: PriceUnit | string | null;
    coverImagePath?: string | null;
  } | null;
  title: string;
  productType?: string | null;
  description?: string | null;
  referenceImagePath?: string | null;
  quantity?: string | number | null;
  unit?: PriceUnit | null;
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  locationLabel?: string | null;
  deliveryMode?: MarketplaceRequestDeliveryMode | null;
  deadlineAt?: string | null;
  expiresAt?: string | null;
  pricePreference?: MarketplaceRequestPricePreference | null;
  budgetPrice?: string | number | null;
  targetSupplierRoles?: SupplierRole[] | null;
  status: MarketplaceRequestStatus;
  approvalStatus?: MarketplaceRequestApprovalStatus | null;
  promotionTier?: MarketplacePromotionTier | null;
  quickUntil?: string | null;
  pinUntil?: string | null;
  bidCount?: number | null;
  maxBidCount?: number | null;
  bidSlotsPurchased?: number | null;
  requesterUnread?: boolean;
  supplierUnread?: boolean;
  acceptedProposalId?: number | null;
  proposalsCount?: number;
  acceptedQuantity?: number | string | null;
  remainingQuantity?: number | string | null;
  proposals?: MarketplaceProposal[];
  bids?: MarketplaceProposal[];
  /** Present on supplier inbox rows: viewer already has a PENDING bid. */
  hasMyPendingBid?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type MarketplaceOrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PENDING_PAYMENT"
  | "ACTIVE"
  | "AWAITING_DELIVERY"
  | "INSPECTION_PENDING"
  | "AWAITING_FINAL_PAYMENT"
  | "PAYOUT_PENDING"
  | "COMPLETED"
  | "CANCELLED"
  | "DISPUTED"
  | "PENALIZED"
  | "CONFIRMED";

export type MarketplaceContractMode = "CONTACT_ONLY" | "ESCROW";

export type MarketplaceOrder = {
  id: number;
  contractRef?: string | null;
  conversationPublicId?: string | null;
  requestId: number;
  proposalId?: number;
  bidId?: number;
  businessId: number;
  requesterUserId: number;
  agreedPrice: string | number;
  quantity?: string | number | null;
  unit?: PriceUnit | null;
  status: MarketplaceOrderStatus;
  mode?: MarketplaceContractMode | null;
  depositAmount?: string | number | null;
  contractTotal?: string | number | null;
  finalDueAmount?: string | number | null;
  platformFeeAmount?: string | number | null;
  amountPaidByBuyer?: string | number | null;
  amountHeld?: string | number | null;
  requestTitle?: string | null;
  business?: {
    id: number;
    name: string;
    slug?: string;
    contactPhone?: string | null;
  } | null;
  requester?: {
    id: number;
    name?: string | null;
    phone?: string | null;
  } | null;
  role?: "BUYER" | "SUPPLIER";
  businessKind?: BusinessKind;
  createdAt: string;
  updatedAt?: string;
};

export type MarketplaceProposal = {
  id: number;
  requestId: number;
  businessId: number;
  business?: {
    id: number;
    name: string;
    slug?: string;
  };
  price: string | number;
  unit?: PriceUnit | null;
  message?: string | null;
  deliveryDays?: number | null;
  deliveryKind?: SupplyDeliveryKind | null;
  deliveryKindLabel?: string | null;
  availableQty?: string | number | null;
  depositAmount?: string | number | null;
  status: MarketplaceProposalStatus;
  media?: Array<{ id: number; filePath: string; sortOrder?: number }>;
  imagePaths?: string[];
  createdAt: string;
  updatedAt?: string;
};

export type SupplyRfpQuota = {
  freeLimit: number;
  freeUsed: number;
  freeRemaining: number;
  purchasedRemaining: number;
  totalRemaining: number;
  enforceQuota?: boolean;
};

export type SupplyPromotionFees = {
  enabled: boolean;
  quickFeeToman: number;
  pinFeeToman: number;
  quickDurationHours: number;
  pinDurationHours: number;
  maxQuickPerBuyerPerWeek: number;
  slotPackPlus5FeeToman: number;
  slotPackUnlimitedFeeToman: number;
  quickBonusSlots: number;
  pinIncludesUnlimitedBids: boolean;
  enforceBidCaps: boolean;
};

export type SupplyPaymentOutcome = {
  outcome?: "WALLET_PAID" | "GATEWAY_REDIRECT";
  gatewayUrl?: string;
  paymentPublicId?: string;
  token?: string;
  amount?: number;
  shortfall?: number;
  requiredAmount?: number;
  walletBalance?: number;
  availableToSpend?: number;
  order?: MarketplaceOrder;
  request?: MarketplaceRequest;
  action?: string;
  acceptFee?: number;
  depositAmount?: number;
  finalAmount?: number;
  holdId?: number | null;
};
