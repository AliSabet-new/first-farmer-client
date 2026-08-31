"use client";

import { usePathname } from "next/navigation";

import {
  DEFAULT_HUB_ACTIONS,
  MobileTabBarWithSuspense,
  type HubAction,
} from "@/components/mobile-tab-bar";

const HIDE_TAB_BAR_PATTERNS = [
  /^\/suppliers\/apply$/,
  /^\/suppliers\/apply-intro$/,
  /^\/suppliers\/request$/,
  /^\/suppliers\/[^/]+$/,
  /^\/suppliers\/[^/]+\/items\/\d+$/,
  /^\/suppliers\/[^/]+\/request$/,
  /^\/businesses\/[^/]+$/,
];

const SUPPLIERS_HUB_ACTIONS: HubAction[] = [
  {
    id: "supply-request",
    title: "ثبت درخواست تأمین",
    description: "خرید عمده؛ تأمین‌کنندگان پیشنهاد می‌دهند",
    href: "/suppliers/request",
    requiresAuth: true,
  },
  ...DEFAULT_HUB_ACTIONS,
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
  const isSuppliersFeed = pathname === "/suppliers";

  return (
    <>
      <div className="mx-auto min-h-screen w-full max-w-md">{children}</div>
      {!hideTabBar ? (
        <MobileTabBarWithSuspense
          {...(isSuppliersFeed
            ? {
                hubActions: SUPPLIERS_HUB_ACTIONS,
                hubTitle: "تأمین و خرید عمده",
                hubDescription: "درخواست تأمین ثبت کنید یا از منوی اصلی اقدام کنید",
                fabAriaLabel: "منوی درخواست تأمین",
              }
            : {})}
        />
      ) : null}
    </>
  );
};
