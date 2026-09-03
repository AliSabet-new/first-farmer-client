"use client";

import { usePathname } from "next/navigation";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";

const HIDE_TAB_BAR_PATTERNS = [
  /^\/product-suppliers\/apply$/,
  /^\/product-suppliers\/request$/,
  /^\/product-suppliers\/[^/]+$/,
  /^\/product-suppliers\/[^/]+\/items\/\d+$/,
  /^\/product-suppliers\/[^/]+\/request$/,
];

export const ProductSuppliersLayoutShell = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const pathname = usePathname();
  const hideTabBar = HIDE_TAB_BAR_PATTERNS.some((pattern) =>
    pattern.test(pathname ?? ""),
  );

  return (
    <>
      <div className="mx-auto min-h-screen w-full max-w-md">{children}</div>
      {!hideTabBar ? <MobileTabBarWithSuspense /> : null}
    </>
  );
};
