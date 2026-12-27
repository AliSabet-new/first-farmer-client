"use client";

import { Phone, Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { AiOutlineVideoCameraAdd } from "react-icons/ai";
import { toast } from "sonner";

import { NavCreateButton } from "@/components/mobile-tab-bar/components/nav-create-button";
import { TabBarItem } from "@/components/mobile-tab-bar/components/tab-item";
import { BOTTOM_NAV_PLUS_TAB_ITEMS, DEFAULT_HUB_ACTIONS } from "@/components/mobile-tab-bar/config";
import {
  BOTTOM_NAV_BAR_CLASS,
  BOTTOM_NAV_BAR_DARK_CLASS,
  BOTTOM_NAV_RESERVE_CLASS,
  BOTTOM_NAV_WRAPPER_CLASS,
} from "@/components/mobile-tab-bar/constants";
import { Z_INDEX } from "@/constants";
import { getUnseenMessages } from "@/features/chat/api/unseen-messages";
import { usePriceInquiryUnreadCount } from "@/features/marketplace/api/use-marketplace.api";
import {
  fetchUserVideoUploadEnabled,
  userVideoUploadSettingQueryKey,
} from "@/features/video/api/use-user-video-upload-setting.api";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import { cn } from "@/lib/utils";
import { useAuthStatus } from "@/hooks/use-auth-status";
import { useIsClient } from "@/lib/use-is-client";
import { useSession } from "@/providers/session-provider";

import type { BottomNavigationPlusProps } from "@/components/bottom-navigation-plus/types";

const NEW_ITEM_ROUTES: Record<BottomNavigationPlusProps["type"], string> = {
  land: "/products/new",
  ads: "/ads/new",
  video: "/videos/new",
};

const CREATE_LABELS: Record<BottomNavigationPlusProps["type"], string> = {
  land: "ثبت محصول",
  ads: "ثبت آگهی",
  video: "بارگذاری ویدیو",
};

export const BottomNavigationPlus = ({
  type,
  dark = false,
  details,
  onPlusClick,
  videoIcon = false,
  visible = true,
  maxWidth = "max-w-md",
  reserveSpace = true,
}: BottomNavigationPlusProps) => {
  const pathname = usePathname();
  const { hasSession } = useSession();
  const isClient = useIsClient();
  const authStatus = useAuthStatus();

  const { data: unseenMessages = null } = useQuery({
    queryKey: ["chatrooms", "unseen"],
    queryFn: () => getUnseenMessages(),
    enabled: hasSession && isClient,
  });
  const { data: inquiryUnread } = usePriceInquiryUnreadCount(hasSession && isClient);

  const isDetailsMode = details === true && typeof onPlusClick === "function";
  const isUserVideoUploadNav = type === "video" && videoIcon && !isDetailsMode;

  const { data: userVideoUploadEnabled = false, isLoading: isVideoUploadSettingLoading } =
    useQuery({
      queryKey: userVideoUploadSettingQueryKey,
      queryFn: fetchUserVideoUploadEnabled,
      enabled: isUserVideoUploadNav,
      staleTime: 60_000,
    });

  const getBadgeCount = (badgeKey?: string) => {
    if (badgeKey !== "unseen-messages") return null;
    const total = (unseenMessages ?? 0) + (inquiryUnread?.unread ?? 0);
    return total > 0 ? total : null;
  };

  const handleCreateNew = useCallback(() => {
    if (isUserVideoUploadNav && isVideoUploadSettingLoading) return;
    if (isUserVideoUploadNav && !userVideoUploadEnabled) {
      toast.message("بارگذاری ویدیو فعلاً غیرفعال است");
      return;
    }

    const primaryAction = DEFAULT_HUB_ACTIONS.find((action) =>
      type === "land" ? action.id === "product" : type === "ads" ? action.id === "ad" : false,
    );
    navigateToProtectedRoute(primaryAction?.href ?? NEW_ITEM_ROUTES[type]);
  }, [
    isUserVideoUploadNav,
    isVideoUploadSettingLoading,
    type,
    userVideoUploadEnabled,
  ]);

  const createLabel = isDetailsMode ? "تماس" : CREATE_LABELS[type];
  const createIcon = isDetailsMode ? (
    <Phone className="size-5" strokeWidth={2.5} />
  ) : videoIcon ? (
    <AiOutlineVideoCameraAdd size={20} />
  ) : (
    <Plus className="size-5" strokeWidth={2.5} />
  );

  const renderTabGroup = (items: typeof BOTTOM_NAV_PLUS_TAB_ITEMS) =>
    items.map((item) => (
      <TabBarItem
        key={item.id}
        item={item}
        dark={dark}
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
          !visible && "pointer-events-none translate-y-full opacity-0",
        )}
        style={{ zIndex: Z_INDEX.mobileTabBar }}
        dir="rtl"
        aria-hidden={!visible}
      >
        <div className={dark ? BOTTOM_NAV_BAR_DARK_CLASS : BOTTOM_NAV_BAR_CLASS}>
          {renderTabGroup(BOTTOM_NAV_PLUS_TAB_ITEMS)}

          <NavCreateButton
            label={createLabel}
            icon={createIcon}
            dark={dark}
            disabled={
              isUserVideoUploadNav &&
              !isVideoUploadSettingLoading &&
              !userVideoUploadEnabled
            }
            onClick={isDetailsMode ? (onPlusClick as () => void) : handleCreateNew}
          />
        </div>
      </div>

      {reserveSpace ? <div className={BOTTOM_NAV_RESERVE_CLASS} aria-hidden /> : null}
    </>
  );
};
