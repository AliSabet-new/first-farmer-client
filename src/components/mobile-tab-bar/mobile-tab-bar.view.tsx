"use client";

import { Suspense, useMemo } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { Image } from "@/components/app-image";

import {
  BOTTOM_NAV_BAR_CLASS,
  BOTTOM_NAV_BAR_DARK_CLASS,
  BOTTOM_NAV_RESERVE_CLASS,
  BOTTOM_NAV_WRAPPER_CLASS,
} from "@/components/mobile-tab-bar/constants";
import { NavCreateButton } from "@/components/mobile-tab-bar/components/nav-create-button";
import { CREATE_HUB_HREF } from "@/features/create/create-hub.config";
import { TabBarItem } from "@/components/mobile-tab-bar/components/tab-item";
import {
  DEFAULT_TAB_ITEMS,
  MOBILE_TAB_BAR_DEFAULTS,
} from "@/components/mobile-tab-bar/config";
import { Z_INDEX } from "@/constants";
import { isMobileTabBarHidden } from "@/components/mobile-tab-bar/hidden-paths";
import { ApplyDrawerHost } from "@/features/businesses/components/apply-drawer-host.view";
import { getUnseenMessages } from "@/features/chat/api/unseen-messages";
import { usePriceInquiryUnreadCount } from "@/features/marketplace/api/use-marketplace.api";
import { useAuthStatus } from "@/hooks/use-auth-status";
import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";
import { useFloatNav } from "@/store/use-float-nav";
import { useSession } from "@/providers/session-provider";

import type { MobileTabBarProps } from "@/components/mobile-tab-bar/types";

const splitTabItems = (items: MobileTabBarProps["items"]) => {
  const resolvedItems = items ?? DEFAULT_TAB_ITEMS;
  const midpoint = Math.ceil(resolvedItems.length / 2);

  return {
    startItems: resolvedItems.slice(0, midpoint),
    endItems: resolvedItems.slice(midpoint),
  };
};

export const MobileTabBar = ({
  items = DEFAULT_TAB_ITEMS,
  dark = false,
  reserveSpace = true,
  maxWidth = MOBILE_TAB_BAR_DEFAULTS.maxWidth,
  fabLabel = MOBILE_TAB_BAR_DEFAULTS.fabLabel,
  fabIconSrc = MOBILE_TAB_BAR_DEFAULTS.fabIconSrc,
  fabAriaLabel = MOBILE_TAB_BAR_DEFAULTS.fabAriaLabel,
  className,
}: MobileTabBarProps) => {
  const pathname = usePathname();
  const hideTabBar = isMobileTabBarHidden(pathname);
  const { hasSession } = useSession();
  const isClient = useIsClient();
  const authStatus = useAuthStatus();
  const { data: unseenMessages = null } = useQuery({
    queryKey: ["chatrooms", "unseen"],
    queryFn: () => getUnseenMessages(),
    enabled: hasSession && isClient,
  });
  const { data: inquiryUnread } = usePriceInquiryUnreadCount(
    hasSession && isClient,
  );
  const isFloatNavVisible = useFloatNav((state) => state.isVisible);

  const { startItems, endItems } = useMemo(() => splitTabItems(items), [items]);

  const getBadgeCount = (badgeKey?: string) => {
    if (badgeKey === "unseen-messages") {
      const chat = unseenMessages ?? 0;
      const inquiries = inquiryUnread?.buyerUnread ?? 0;
      const total = chat + inquiries;
      return total > 0 ? total : null;
    }

    return null;
  };

  if (hideTabBar) {
    return <ApplyDrawerHost />;
  }

  const showNavChrome = isFloatNavVisible;

  const renderTabGroup = (tabItems: NonNullable<MobileTabBarProps["items"]>) =>
    tabItems.map((item) => (
      <TabBarItem
        key={item.id}
        item={item}
        dark={dark}
        active={
          pathname === item.href ||
          (item.href === "/" && pathname === "/mobile") ||
          (item.href === "/profile/orders" &&
            pathname.startsWith("/profile/orders/"))
        }
        badgeCount={getBadgeCount(item.badgeKey)}
        authStatus={authStatus}
      />
    ));

  return (
    <>
      <ApplyDrawerHost />
      <div
        className={cn(
          BOTTOM_NAV_WRAPPER_CLASS,
          maxWidth,
          "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
          !showNavChrome && "pointer-events-none translate-y-full opacity-0",
          className,
        )}
        style={{ zIndex: Z_INDEX.mobileTabBar }}
        dir="rtl"
      >
        <div
          className={dark ? BOTTOM_NAV_BAR_DARK_CLASS : BOTTOM_NAV_BAR_CLASS}
        >
          {renderTabGroup(startItems)}

          <NavCreateButton
            label={fabLabel}
            ariaLabel={fabAriaLabel}
            href={CREATE_HUB_HREF}
            dark={dark}
            icon={
              <Image
                src={fabIconSrc}
                alt=""
                width={22}
                height={22}
                aboveFold
                unoptimized
                className="size-[22px] object-contain"
              />
            }
          />

          {renderTabGroup(endItems)}
        </div>
      </div>

      {reserveSpace ? (
        <div className={BOTTOM_NAV_RESERVE_CLASS} aria-hidden />
      ) : null}
    </>
  );
};

export const MobileTabBarWithSuspense = (props: MobileTabBarProps) => {
  return (
    <Suspense
      fallback={
        props.reserveSpace === false ? null : (
          <div className={BOTTOM_NAV_RESERVE_CLASS} />
        )
      }
    >
      <MobileTabBar {...props} />
    </Suspense>
  );
};
