"use client";

import { usePathname } from "next/navigation";

import {
  DEFAULT_HUB_ACTIONS,
  MobileTabBarWithSuspense,
  type HubAction,
} from "@/components/mobile-tab-bar";

const HIDE_TAB_BAR_PATTERNS = [
  /^\/suppliers\/apply$/,
  /^\/suppliers\/request$/,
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
  {
    id: "supplier-apply",
    title: "ثبت‌نام تأمین‌کننده",
    description: "اگر تأمین‌کننده هستید، پروفایل بسازید",
    href: "/suppliers/apply?category=SUPPLIER",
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
                hubDescription: "درخواست ثبت کنید یا به‌عنوان تأمین‌کننده عضو شوید",
                fabAriaLabel: "منوی درخواست تأمین و ثبت‌نام",
              }
            : {})}
        />
      ) : null}
    </>
  );
};
