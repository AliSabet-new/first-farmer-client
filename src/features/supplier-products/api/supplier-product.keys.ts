import type { BusinessKind } from "@/features/businesses/business-kind";

export const supplierProductKeys = {
  all: ["supplier-products"] as const,
  mine: (businessId?: number) =>
    [...supplierProductKeys.all, "mine", businessId ?? "any"] as const,
  mineOne: (id: number, kind?: BusinessKind) =>
    [...supplierProductKeys.all, "mine", kind ?? "PRODUCT", id] as const,
};
