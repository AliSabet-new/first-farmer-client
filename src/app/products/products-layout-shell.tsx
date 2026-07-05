"use client";

import { usePathname } from "next/navigation";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";

const PRODUCT_DETAIL_PATTERN = /^\/products\/\d+$/;
const PRODUCT_CREATE_PATTERN = /^\/products\/new$/;

export const ProductsLayoutShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const isProductDetail = PRODUCT_DETAIL_PATTERN.test(pathname ?? "");
  const isProductCreate = PRODUCT_CREATE_PATTERN.test(pathname ?? "");
  const hideTabBar = isProductDetail || isProductCreate;

  return (
    <>
      <div className="mx-auto min-h-screen w-full max-w-md">{children}</div>
      {!hideTabBar ? <MobileTabBarWithSuspense /> : null}
    </>
  );
};
