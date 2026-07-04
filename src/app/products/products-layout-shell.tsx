"use client";

import { usePathname } from "next/navigation";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";

const PRODUCT_DETAIL_PATTERN = /^\/products\/\d+$/;

export const ProductsLayoutShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const isProductDetail = PRODUCT_DETAIL_PATTERN.test(pathname ?? "");

  return (
    <>
      <div className="mx-auto min-h-screen w-full max-w-md">{children}</div>
      {!isProductDetail ? <MobileTabBarWithSuspense /> : null}
    </>
  );
};
