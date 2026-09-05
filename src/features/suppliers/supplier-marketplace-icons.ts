import type { BusinessKind } from "@/features/businesses/business-kind";

/** Browse / directory tiles — match files in /public/icons */
export const PRODUCT_SUPPLIERS_ICON = "/icons/product-suppliers.webp";
export const INPUTS_SUPPLIERS_ICON = "/icons/inputs-suppliers.webp";
export const EQUIPMENT_SUPPLIERS_ICON = "/icons/equipments-suppliers.webp";

/** Apply / ثبت‌نام tiles — match files in /public/icons */
export const APPLY_PRODUCT_SUPPLIER_ICON = "/icons/apply-product-supplier.webp";
export const APPLY_INPUTS_SUPPLIER_ICON = "/icons/apply-inputs-suppliers.webp";
export const APPLY_EQUIPMENT_SUPPLIER_ICON = "/icons/apply-equipments-suppliers.webp";
export const APPLY_SUPPLIER_ICON = "/icons/apply-suppliers.webp";

export const DEFAULT_APPLY_SUPPLIER_ICON = APPLY_SUPPLIER_ICON;
export const DEFAULT_SUPPLIER_DIRECTORY_ICON = PRODUCT_SUPPLIERS_ICON;

export const supplierDirectoryIcon = (kind: BusinessKind) => {
  if (kind === "INPUTS") return INPUTS_SUPPLIERS_ICON;
  if (kind === "EQUIPMENT") return EQUIPMENT_SUPPLIERS_ICON;
  return PRODUCT_SUPPLIERS_ICON;
};

export const applySupplierKindIcon = (kind: BusinessKind) => {
  if (kind === "INPUTS") return APPLY_INPUTS_SUPPLIER_ICON;
  if (kind === "EQUIPMENT") return APPLY_EQUIPMENT_SUPPLIER_ICON;
  return APPLY_PRODUCT_SUPPLIER_ICON;
};
