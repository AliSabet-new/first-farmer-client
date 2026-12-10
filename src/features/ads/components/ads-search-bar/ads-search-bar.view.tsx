"use client";

import { ProductsSearchBar } from "@/features/products/components/products-search-bar";

type AdsSearchBarProps = {
  value: string;
  locationLabel: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onLocationClick: () => void;
};

/** Same search chrome as /products — shared ProductsSearchBar. */
export const AdsSearchBar = (props: AdsSearchBarProps) => (
  <ProductsSearchBar
    {...props}
    placeholder="جستجوی آگهی"
    createHref="/ads/new"
    createLabel="ثبت آگهی"
  />
);
