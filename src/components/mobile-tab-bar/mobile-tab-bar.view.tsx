"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import {
  BOTTOM_NAV_BAR_CLASS,
  BOTTOM_NAV_BAR_DARK_CLASS,
  BOTTOM_NAV_RESERVE_CLASS,
  BOTTOM_NAV_WRAPPER_CLASS,
} from "@/components/mobile-tab-bar/constants";
import { CreateHubSheet } from "@/components/mobile-tab-bar/components/create-hub-sheet";
import { NavCreateButton } from "@/components/mobile-tab-bar/components/nav-create-button";
import { TabBarItem } from "@/components/mobile-tab-bar/components/tab-item";
import {
  DEFAULT_HUB_ACTIONS,
  DEFAULT_TAB_ITEMS,
  MOBILE_TAB_BAR_DEFAULTS,
} from "@/components/mobile-tab-bar/config";
import { Z_INDEX } from "@/constants";
import { isMobileTabBarHidden } from "@/components/mobile-tab-bar/hidden-paths";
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
  hubActions = DEFAULT_HUB_ACTIONS,
  dark = false,
  reserveSpace = true,
  maxWidth = MOBILE_TAB_BAR_DEFAULTS.maxWidth,
  fabLabel = MOBILE_TAB_BAR_DEFAULTS.fabLabel,
  fabAriaLabel = MOBILE_TAB_BAR_DEFAULTS.fabAriaLabel,
  hubTitle = MOBILE_TAB_BAR_DEFAULTS.hubTitle,
  hubDescription = MOBILE_TAB_BAR_DEFAULTS.hubDescription,
  className,
}: MobileTabBarProps) => {
  const pathname = usePathname();
  const hideTabBar = isMobileTabBarHidden(pathname);
  // Kept in local state (not the URL) so navigating from the hub sheet doesn't
  // leave a history entry that would re-open the sheet when the user goes back.
  const [hubOpenPath, setHubOpenPath] = useState<string | null>(null);
  const hubOpen = hubOpenPath === pathname;
  const { hasSession } = useSession();
  const isClient = useIsClient();
  const authStatus = useAuthStatus();
  const { data: unseenMessages = null } = useQuery({
    queryKey: ["chatrooms", "unseen"],
    queryFn: () => getUnseenMessages(),
    enabled: hasSession && isClient,
  });
  const { data: inquiryUnread } = usePriceInquiryUnreadCount(hasSession && isClient);
  const isFloatNavVisible = useFloatNav((state) => state.isVisible);

  const { startItems, endItems } = useMemo(() => splitTabItems(items), [items]);

  const openHubSheet = useCallback(() => {
    setHubOpenPath(pathname);
  }, [pathname]);

  const closeHubSheet = useCallback(() => {
    setHubOpenPath(null);
  }, []);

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
    return null;
  }

  const showNavChrome = isFloatNavVisible && !hubOpen;

  const renderTabGroup = (tabItems: NonNullable<MobileTabBarProps["items"]>) =>
    tabItems.map((item) => (
      <TabBarItem
        key={item.id}
        item={item}
        active={pathname === item.href}
        badgeCount={getBadgeCount(item.badgeKey)}
        authStatus={authStatus}
      />
    ));

  return (
    <>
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
            onClick={openHubSheet}
          />

          {renderTabGroup(endItems)}
        </div>
      </div>

      <CreateHubSheet
        open={hubOpen}
        onOpenChange={(open) => {
          if (!open) {
            closeHubSheet();
          }
        }}
        actions={hubActions}
        title={hubTitle}
        description={hubDescription}
      />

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
