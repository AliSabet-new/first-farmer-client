export type CompareOfferSummary = {
  id: number;
  sourceType: "farmer_product" | "classified_ad" | "supplier_listing";
  title: string;
  href: string;
  price: number | null;
  weight?: number | null;
  unit: string | null;
  coverImage?: string | null;
  cityId: number | null;
  cityName: string | null;
  observedAt: string | null;
  trustLevel?: number | null;
  quoteRequired?: boolean;
  isSpecialSale?: boolean;
  promotionUntil?: string | null;
};

export type CompareHubPrice = {
  hubId: number;
  hubName: string;
  trackedItemId: number;
  minPrice: number;
  maxPrice: number;
  referencePrice: number | null;
  price: number;
  unit: string;
  observedAt: string;
  changePercent: number | null;
  freshness: "current" | "stale";
};

export type CompareRecommendation = {
  id: string;
  type:
    | "lowest_hub_price"
    | "lowest_listed_offer"
    | "closest_to_avg"
    | "verified_supplier"
    | "special_sale";
  title: string;
  reason: string;
  sourceType: string;
  sourceId: string;
  href: string;
  price?: number;
  unit?: string;
  cityId?: number;
  observedAt?: string;
  caveats?: string[];
};

export type CompareWarning = {
  id: string;
  code: string;
  message: string;
};

export type CompareOverview = {
  commodity: {
    id: string;
    trackedItemId: number;
    name: string;
    icon: string | null;
    unit: string | null;
    grade: string | null;
  };
  hubPrices: CompareHubPrice[];
  changeSummary?: {
    direction: "up" | "down" | "unchanged";
    changePercent: number;
    periodLabel: string;
    sampleCount: number;
  };
  hubSummary: {
    minPrice: number;
    maxPrice: number;
    referencePrice: number | null;
    avgPrice: number | null;
    hubCount: number;
  } | null;
  offerSummary: {
    avgPrice: number | null;
    inBandCount: number;
    outOfBandCount: number;
    pricedCount: number;
  };
  offers: {
    farmerProducts: CompareOfferSummary[];
    ads: CompareOfferSummary[];
    supplierListings: CompareOfferSummary[];
    outOfBand: {
      farmerProducts: CompareOfferSummary[];
      ads: CompareOfferSummary[];
    };
  };
  specialSales: CompareOfferSummary[];
  recommendations: CompareRecommendation[];
  warnings: CompareWarning[];
  meta: {
    generatedAt: string;
    cityId?: number;
    dataCoverage: "good" | "partial" | "limited";
    partialErrors?: string[];
  };
};

export type CompareHomeMover = {
  trackedItemId: number;
  commodityId: number;
  commodityName: string;
  commodityIcon: string | null;
  hubName: string;
  unit: string;
  maxPrice: number | null;
  changePercent: number | null;
  href: string;
};

export type CompareHome = {
  movers: CompareHomeMover[];
  hubs: Array<{ id: number; name: string; slug: string }>;
  specialSales: { products: unknown[]; ads: unknown[] };
  meta: { generatedAt: string };
};

export type HistoryPoint = {
  observedAt: string;
  price: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  referencePrice: number | null;
  changePercent: number | null;
  unit: string;
};

export type TrackedItemHistory = {
  scope: {
    trackedItemId: number;
    hubId: number;
    hubName: string;
    commodityId: number;
    commodityName: string;
    commodityIcon: string | null;
    unit: string;
    variantId: number | null;
    variantName: string | null;
  };
  range: { from: string; to: string };
  points: HistoryPoint[];
  meta: { pointCount: number; hasGaps: boolean };
};

export type CommoditySearchHit = {
  trackedItemId: number;
  hubId: number;
  hubName: string;
  commodityId: number;
  commodityName: string;
  commodityIcon: string | null;
  unit: string;
  variantId: number | null;
  variantName: string | null;
  href?: string;
};

export type MarketplaceIntent = "inputs" | "equipment" | "general";

export type MarketplacePrimaryGroup =
  | "inputsSuppliers"
  | "equipmentSuppliers"
  | "products"
  | "ads"
  | "productSuppliers";

export type CompareResolveDestination =
  | "pulse"
  | "picker"
  | "handoff"
  | "clarify"
  | "empty";

export type CompareRoutingConfidence = "high" | "medium" | "low";

export type CompareRouteOption = {
  label: string;
  href: string;
  lane: MarketplacePrimaryGroup | string;
};

export type CompareResolve = {
  q: string;
  marketHits: Array<{
    trackedItemId: number;
    commodityName: string;
    commodityIcon: string | null;
    hubName: string;
    variantName: string | null;
    href: string;
  }>;
  hasMarketplaceSignal: boolean;
  destination: CompareResolveDestination;
  primaryTrackedItemId?: number;
  /** Absolute app path with ?search= for destination handoff. */
  href?: string;
  confidence?: CompareRoutingConfidence;
  primaryLane?: MarketplacePrimaryGroup;
  alternates?: CompareRouteOption[];
  clarifyOptions?: CompareRouteOption[];
};

export type CompareHandoffInsights = {
  q: string;
  lane: MarketplacePrimaryGroup;
  intent: MarketplaceIntent;
  recommendations: CompareRecommendation[];
  /** One-line judgment for the strip. */
  judgment?: string;
  summary: {
    avgPrice: number | null;
    avgReliable: boolean;
    avgUnitLabel: "KG" | "PACK" | "COUNT" | null;
    sparseHint: string | null;
    weak?: boolean;
  };
};

export type CompareMarketplacePulse = {
  query: string;
  mode: "marketplace";
  intent: MarketplaceIntent;
  headline: string;
  badge: string;
  subtitle: string;
  primaryGroup: MarketplacePrimaryGroup;
  primaryCta: { label: string; href: string };
  summary: {
    avgPrice: number | null;
    avgReliable: boolean;
    avgUnitLabel?: "KG" | "PACK" | "COUNT" | null;
    pricedCount: number;
    fairPricedCount?: number;
    productCount: number;
    adCount: number;
    inputsCount: number;
    equipmentCount: number;
    productSupplierCount: number;
    sparseHint?: string | null;
  };
  recommendations: CompareRecommendation[];
  warnings: CompareWarning[];
  groups: {
    products: CompareOfferSummary[];
    ads: CompareOfferSummary[];
    inputsSuppliers: CompareOfferSummary[];
    equipmentSuppliers: CompareOfferSummary[];
    productSuppliers: CompareOfferSummary[];
  };
  meta: {
    generatedAt: string;
    partialErrors: string[];
    dataCoverage: "good" | "partial" | "limited";
  };
};
