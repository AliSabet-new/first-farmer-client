"use client";

import { usePathname } from "next/navigation";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";

/** Shared apply hub under /suppliers — browse feeds live on *-suppliers routes. */
const HIDE_TAB_BAR_PATTERNS = [
  /^\/suppliers\/apply$/,
  /^\/suppliers\/apply-intro$/,
];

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
      {!hideTabBar ? <MobileTabBarWithSuspense /> : null}
    </>
  );
};
