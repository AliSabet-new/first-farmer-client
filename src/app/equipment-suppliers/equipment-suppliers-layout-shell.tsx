"use client";

import { usePathname } from "next/navigation";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";

const HIDE_TAB_BAR_PATTERNS = [
  /^\/equipment-suppliers\/apply$/,
  /^\/equipment-suppliers\/request$/,
  /^\/equipment-suppliers\/[^/]+$/,
  /^\/equipment-suppliers\/[^/]+\/items\/\d+$/,
  /^\/equipment-suppliers\/[^/]+\/request$/,
];

export const EquipmentSuppliersLayoutShell = ({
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
