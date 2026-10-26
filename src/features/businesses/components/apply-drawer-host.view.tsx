"use client";

import { ApplyCategorySheet } from "@/features/businesses/components/apply-category-sheet.view";
import { useApplyDrawerQuery } from "@/features/businesses/hooks/use-apply-drawer-query";

/**
 * Single host for supplier / service-provider register drawers driven by `?apply=`.
 * Mount once (e.g. mobile tab bar) so every page can open them via the URL.
 */
export const ApplyDrawerHost = () => {
  const { isSupplierOpen, isServiceOpen, onSupplierOpenChange, onServiceOpenChange } =
    useApplyDrawerQuery();

  return (
    <>
      <ApplyCategorySheet
        open={isSupplierOpen}
        onOpenChange={onSupplierOpenChange}
        step="apply-kind"
      />
      <ApplyCategorySheet
        open={isServiceOpen}
        onOpenChange={onServiceOpenChange}
        step="apply-service-category"
      />
    </>
  );
};
