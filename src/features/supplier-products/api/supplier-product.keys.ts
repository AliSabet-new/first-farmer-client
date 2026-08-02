export const supplierProductKeys = {
  all: ["supplier-products"] as const,
  mine: (businessId?: number) =>
    [...supplierProductKeys.all, "mine", businessId ?? "any"] as const,
  mineOne: (id: number) => [...supplierProductKeys.all, "mine", id] as const,
};
