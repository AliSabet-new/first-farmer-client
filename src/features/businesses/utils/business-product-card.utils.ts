import {
  formatCurrency,
} from "@/lib/format-currency";
import {
  formatSupplierBasePrice,
  formatSupplierBasePriceValue,
  formatSupplierCapacity,
  formatSupplierMinOrderValue,
  resolveListingDiscountPercent,
  resolveSupplierEffectivePrice,
} from "@/features/businesses/utils/marketplace-labels.utils";
import type {
  BusinessProduct,
  PriceUnit,
  SupplierCatalogProduct,
} from "@/features/businesses/types";
import { formatCatalogSpecLine } from "@/features/supplier-products/utils/listing-display.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import type { BusinessKind } from "@/features/businesses/business-kind";

export type BusinessProductCardItem = {
  id: number;
  title: string;
  coverImageUrl: string;
  cityName: string | null;
  provinceName: string | null;
  weightLabel: string | null;
  priceLabel: string | null;
  priceFromValue: string | null;
  /** Original base price label before discount (strikethrough). */
  originalPriceFromValue?: string | null;
  discountPercent?: number | null;
  discountedPriceLabel?: string | null;
  minOrderValue: string | null;
  isNegotiable: boolean;
  kind: "SUPPLIER_CATALOG" | "OWNER_PRODUCT";
  unit?: PriceUnit | string | null;
  minOrderUnit?: PriceUnit | string | null;
  basePrice?: string | number | null;
  discount?: string | number | null;
  specLine?: string | null;
  originLabel?: string | null;
  brand?: string | null;
  packSize?: string | null;
  availabilityStatus?: "READY" | "INQUIRY" | "LIMITED" | string | null;
  averageScore?: number | null;
  hasBuyLink?: boolean;
};

export const buildDirectSupplyRequestHref = (
  slug: string,
  product?: Pick<BusinessProductCardItem, "id" | "title" | "unit" | "minOrderUnit"> & {
    weightLabel?: string | null;
    quantity?: string | number | null;
  },
  stack: BusinessKind = "PRODUCT",
) => {
  const base =
    stack === "INPUTS"
      ? `/inputs-suppliers/${slug}/request`
      : stack === "EQUIPMENT"
        ? `/equipment-suppliers/${slug}/request`
        : `/product-suppliers/${slug}/request`;
  if (!product) return base;

  const params = new URLSearchParams({
    productId: String(product.id),
    title: product.title,
  });
  if (product.weightLabel) {
    params.set("capacity", product.weightLabel);
  }
  if (product.unit) {
    params.set("unit", String(product.unit));
  } else if (product.minOrderUnit) {
    params.set("unit", String(product.minOrderUnit));
  }
  if (product.quantity != null && product.quantity !== "") {
    params.set("quantity", String(product.quantity));
  }

  return `${base}?${params.toString()}`;
};

type LocationFallback = {
  cityName?: string | null;
  provinceName?: string | null;
};

const isSupplierCatalog = (
  product: Pick<BusinessProduct, "kind" | "priceOnRequest">,
) => product.kind === "SUPPLIER_CATALOG" || Boolean(product.priceOnRequest);

type BusinessProductCardSource = Pick<
  BusinessProduct,
  | "id"
  | "title"
  | "coverImage"
  | "cityName"
  | "kind"
  | "priceOnRequest"
  | "capacityAmount"
  | "capacityUnit"
  | "capacityPeriod"
  | "isNegotiable"
  | "unit"
  | "priceUnit"
  | "minOrderUnit"
  | "basePrice"
  | "discount"
  | "minOrderQty"
  | "specLine"
  | "originRegion"
  | "brand"
  | "packSize"
  | "availabilityStatus"
  | "averageScore"
  | "hasBuyLink"
> & {
  price?: BusinessProduct["price"];
};

export const normalizeBusinessProductToCardItem = (
  product: BusinessProductCardSource,
  location?: LocationFallback,
): BusinessProductCardItem => {
  const catalog = isSupplierCatalog(product);
  const basePrice = product.basePrice ?? (catalog ? product.price ?? null : null);
  const discount = catalog ? product.discount ?? null : null;
  const priceUnit = product.priceUnit ?? product.unit;
  const minOrderUnit = product.minOrderUnit ?? product.unit;
  const discountPercent = catalog
    ? resolveListingDiscountPercent(discount)
    : null;
  const effective = catalog
    ? resolveSupplierEffectivePrice(basePrice, discount)
    : null;
  const fromPrice = formatSupplierBasePrice(basePrice, priceUnit, discount);
  const priceFromValue = formatSupplierBasePriceValue(
    basePrice,
    priceUnit,
    discount,
  );
  const originalPriceFromValue =
    catalog && discountPercent != null
      ? formatSupplierBasePriceValue(basePrice, priceUnit)
      : null;
  const discountedPriceLabel =
    catalog && discountPercent != null && effective != null
      ? `${formatCurrency(effective)} تومان`
      : null;
  const minOrderValue = catalog
    ? formatSupplierMinOrderValue(product.minOrderQty, minOrderUnit)
    : null;

  return {
    id: product.id,
    title: product.title?.trim() || "محصول",
    coverImageUrl: resolveStorageUrl(product.coverImage) ?? "",
    cityName: product.cityName ?? location?.cityName ?? null,
    provinceName: location?.provinceName ?? null,
    weightLabel: catalog
      ? formatSupplierCapacity(
          product.capacityAmount,
          product.capacityUnit,
          product.capacityPeriod,
        )
      : null,
    priceLabel: catalog
      ? fromPrice ?? null
      : null,
    priceFromValue: catalog ? priceFromValue : null,
    originalPriceFromValue,
    discountPercent,
    discountedPriceLabel,
    minOrderValue,
    isNegotiable: catalog ? !fromPrice : Boolean(product.isNegotiable),
    kind: catalog ? "SUPPLIER_CATALOG" : "OWNER_PRODUCT",
    unit: priceUnit ?? null,
    minOrderUnit: minOrderUnit ?? null,
    basePrice: catalog ? basePrice : null,
    discount: catalog ? discount : null,
    specLine: product.specLine ?? null,
    originLabel: product.originRegion ?? null,
    brand: product.brand?.trim() || null,
    packSize: product.packSize?.trim() || null,
    availabilityStatus:
      product.availabilityStatus ??
      (catalog && !fromPrice ? "INQUIRY" : catalog ? "READY" : null),
    averageScore: product.averageScore ?? null,
    hasBuyLink: Boolean(product.hasBuyLink),
  };
};

export const normalizeSupplierCatalogProductToCardItem = (
  product: SupplierCatalogProduct,
  location?: LocationFallback,
): BusinessProductCardItem =>
  normalizeBusinessProductToCardItem(
    {
      id: product.id,
      title: product.title,
      coverImage: product.coverImage,
      kind: "SUPPLIER_CATALOG",
      priceOnRequest: true,
      capacityAmount: product.capacityAmount,
      capacityUnit: product.capacityUnit,
      capacityPeriod: product.capacityPeriod,
      isNegotiable: true,
      unit: product.priceUnit ?? product.unit,
      priceUnit: product.priceUnit ?? product.unit,
      basePrice: product.basePrice,
      discount: product.discount,
      minOrderQty: product.minOrderQty,
      minOrderUnit: product.minOrderUnit ?? product.unit,
      price: product.basePrice ?? null,
      specLine: formatCatalogSpecLine(product),
      originRegion: product.originRegion,
      brand: product.brand,
      packSize: product.packSize,
      availabilityStatus: product.availabilityStatus,
      averageScore: product.averageScore ?? null,
      hasBuyLink: product.hasBuyLink,
    },
    location,
  );
