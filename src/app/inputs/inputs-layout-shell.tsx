"use client";

import { usePathname } from "next/navigation";

import {
  DEFAULT_HUB_ACTIONS,
  MobileTabBarWithSuspense,
  type HubAction,
} from "@/components/mobile-tab-bar";

const HIDE_TAB_BAR_PATTERNS = [
  /^\/inputs\/request$/,
  /^\/inputs\/[^/]+$/,
  /^\/inputs\/[^/]+\/items\/\d+$/,
  /^\/inputs\/[^/]+\/request$/,
];

const INPUTS_HUB_ACTIONS: HubAction[] = [
  {
    id: "supply-request",
    title: "ثبت درخواست تأمین",
    description: "خرید کود، بذر و سم؛ تأمین‌کنندگان پیشنهاد می‌دهند",
    href: "/inputs/request",
    requiresAuth: true,
  },
  ...DEFAULT_HUB_ACTIONS,
];

export const InputsLayoutShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const hideTabBar = HIDE_TAB_BAR_PATTERNS.some((pattern) => pattern.test(pathname ?? ""));
  const isFeed = pathname === "/inputs";

  return (
    <>
      <div className="mx-auto min-h-screen w-full max-w-md">{children}</div>
      {!hideTabBar ? (
        <MobileTabBarWithSuspense
          {...(isFeed
            ? {
                hubActions: INPUTS_HUB_ACTIONS,
                hubTitle: "تأمین نهاده",
                hubDescription: "درخواست نهاده ثبت کنید یا از منوی اصلی اقدام کنید",
                fabAriaLabel: "منوی درخواست نهاده",
              }
            : {})}
        />
      ) : null}
    </>
  );
};
