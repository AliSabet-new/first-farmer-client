"use client";

import { Suspense, useCallback, useMemo } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { parseAsBoolean, useQueryState } from "nuqs";

import {
  BOTTOM_NAV_NOTCH_GAP_CLASS,
  BOTTOM_NAV_RESERVE_CLASS,
} from "@/components/mobile-tab-bar/constants";
import { CreateHubSheet } from "@/components/mobile-tab-bar/components/create-hub-sheet";
import { FabButton } from "@/components/mobile-tab-bar/components/fab-button";
import { NotchShell } from "@/components/mobile-tab-bar/components/notch-shell";
import { TabBarItem } from "@/components/mobile-tab-bar/components/tab-item";
import {
  DEFAULT_HUB_ACTIONS,
  DEFAULT_TAB_ITEMS,
  MOBILE_TAB_BAR_DEFAULTS,
} from "@/components/mobile-tab-bar/config";
import { getUnseenMessages } from "@/features/chat/api/unseen-messages";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { getAuthToken } from "@/lib/auth-token";
import { cn } from "@/lib/utils";
import { useFloatNav } from "@/store/use-float-nav";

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
  fabIconSrc = MOBILE_TAB_BAR_DEFAULTS.fabIconSrc,
  fabAriaLabel = MOBILE_TAB_BAR_DEFAULTS.fabAriaLabel,
  hubTitle = MOBILE_TAB_BAR_DEFAULTS.hubTitle,
  hubDescription = MOBILE_TAB_BAR_DEFAULTS.hubDescription,
  hubQueryKey = MOBILE_TAB_BAR_DEFAULTS.hubQueryKey,
  className,
}: MobileTabBarProps) => {
  const pathname = usePathname();
  const [hubOpen, setHubOpen] = useQueryState(
    hubQueryKey,
    parseAsBoolean.withDefault(false).withOptions({ history: "push" }),
  );
  const hasMounted = useHasMounted();
  const token = hasMounted ? getAuthToken() : undefined;
  const { data: unseenMessages = null } = useQuery({
    queryKey: ["chatrooms", "unseen", token],
    queryFn: () => getUnseenMessages(token as string),
    enabled: Boolean(token),
  });
  const isFloatNavVisible = useFloatNav((state) => state.isVisible);

  const { startItems, endItems } = useMemo(() => splitTabItems(items), [items]);

  const openHubSheet = useCallback(() => {
    setHubOpen(true);
  }, [setHubOpen]);

  const closeHubSheet = useCallback(() => {
    setHubOpen(false);
  }, [setHubOpen]);

  const getBadgeCount = (badgeKey?: string) => {
    if (badgeKey === "unseen-messages") {
      return unseenMessages;
    }

    return null;
  };

  const showNavChrome = isFloatNavVisible && !hubOpen;

  const renderTabGroup = (tabItems: NonNullable<MobileTabBarProps["items"]>) =>
    tabItems.map((item) => (
      <TabBarItem
        key={item.id}
        item={item}
        active={pathname === item.href}
        badgeCount={getBadgeCount(item.badgeKey)}
      />
    ));

  return (
    <>
      <div
        className={cn(
          className,
          !showNavChrome && "pointer-events-none opacity-0",
        )}
      >
        <FabButton
          label={fabLabel}
          iconSrc={fabIconSrc}
          ariaLabel={fabAriaLabel}
          maxWidth={maxWidth}
          onClick={openHubSheet}
        />

        <NotchShell dark={dark} maxWidth={maxWidth}>
          <div className="flex flex-1 justify-around">{renderTabGroup(startItems)}</div>

          <div className={cn(BOTTOM_NAV_NOTCH_GAP_CLASS, "shrink-0")} aria-hidden />

          <div className="flex flex-1 justify-around">{renderTabGroup(endItems)}</div>
        </NotchShell>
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

      {reserveSpace ? <div className={BOTTOM_NAV_RESERVE_CLASS} aria-hidden /> : null}
    </>
  );
};

export const MobileTabBarWithSuspense = (props: MobileTabBarProps) => {
  return (
    <Suspense fallback={props.reserveSpace === false ? null : <div className={BOTTOM_NAV_RESERVE_CLASS} />}>
      <MobileTabBar {...props} />
    </Suspense>
  );
};
