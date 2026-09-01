"use client";

import { usePathname } from "next/navigation";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import {
  getSupplierMarketplaceHubActions,
  getSupplierMarketplaceHubMeta,
} from "@/features/suppliers/supplier-marketplace-hub.config";

const HIDE_TAB_BAR_PATTERNS = [
  /^\/suppliers\/apply$/,
  /^\/suppliers\/apply-intro$/,
  /^\/suppliers\/request$/,
  /^\/suppliers\/[^/]+$/,
  /^\/suppliers\/[^/]+\/items\/\d+$/,
  /^\/suppliers\/[^/]+\/request$/,
  /^\/businesses\/[^/]+$/,
];

const hubMeta = getSupplierMarketplaceHubMeta("PRODUCT");

export const SuppliersLayoutShell = ({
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
      {!hideTabBar ? (
        <MobileTabBarWithSuspense
          hubActions={getSupplierMarketplaceHubActions("PRODUCT")}
          hubTitle={hubMeta.hubTitle}
          hubDescription={hubMeta.hubDescription}
          fabLabel={hubMeta.fabLabel}
          fabAriaLabel={hubMeta.fabAriaLabel}
        />
      ) : null}
    </>
  );
};
