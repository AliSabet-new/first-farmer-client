import type { ProductDetail, ProductDetailApiItem } from "@/features/products/api/product-detail.types";

export type ListingType = "SALE" | "SELL" | "RENTAL" | "WANTED" | "SERVICE";

export type AdDetailApiItem = Omit<ProductDetailApiItem, "phone" | "price" | "weight" | "plantedAt" | "harvestedAt"> & {
  contactPhone: string | null;
  price: string | null;
  listingType: ListingType;
  attributes: Record<string, unknown> | null;
};

export type AdDetailApiResponse = {
  status: string;
  message: string;
  data: AdDetailApiItem;
};

export type AdAttributeRow = {
  key: string;
  label: string;
  value: string;
  unit?: string | null;
};

export type AdDetail = ProductDetail & {
  listingType: ListingType;
  listingTypeLabel: string;
  attributeRows: AdAttributeRow[];
  attributeGridTitle: string;
};
