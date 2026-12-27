"use client";

import { ProductsSearchBar } from "@/features/products/components/products-search-bar";

type AdsSearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
};

/** Same search chrome as /products — location lives on the filter bar for ads. */
export const AdsSearchBar = (props: AdsSearchBarProps) => (
  <ProductsSearchBar
    {...props}
    placeholder="جستجوی آگهی"
    createHref="/ads/new"
    createLabel="ثبت آگهی"
    showLocation={false}
  />
);
