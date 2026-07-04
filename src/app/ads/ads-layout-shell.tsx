"use client";

import { usePathname } from "next/navigation";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";

const AD_DETAIL_PATTERN = /^\/ads\/\d+$/;

export const AdsLayoutShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const isAdDetail = AD_DETAIL_PATTERN.test(pathname ?? "");

  return (
    <>
      <div className="mx-auto min-h-screen w-full max-w-md">{children}</div>
      {!isAdDetail ? <MobileTabBarWithSuspense /> : null}
    </>
  );
};
