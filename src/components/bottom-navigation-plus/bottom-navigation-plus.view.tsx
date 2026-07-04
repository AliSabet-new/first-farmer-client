"use client";

import { CirclePlus, Info, Phone, Plus } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AiOutlineVideoCameraAdd } from "react-icons/ai";

import { LeftNavNotchClip } from "@/components/icons/left-nav-notch-clip";
import { DEFAULT_HUB_ACTIONS, BOTTOM_NAV_PLUS_TAB_ITEMS } from "@/components/mobile-tab-bar/config";
import { TabBarItem } from "@/components/mobile-tab-bar/components/tab-item";
import { Z_INDEX } from "@/constants";
import { getUnseenMessages } from "@/features/chat/api/unseen-messages";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { getAuthToken } from "@/lib/auth-token";
import { cn } from "@/lib/utils";

import type { BottomNavigationPlusProps } from "@/components/bottom-navigation-plus/types";
import type { TabItem } from "@/components/mobile-tab-bar/types";

const LEFT_NOTCH_BORDER_PATH =
  "M0 0 L0.04 0 C0.07 0 0.095 0.12 0.11 0.24 C0.125 0.38 0.14 0.55 0.18 0.55 C0.22 0.55 0.235 0.38 0.25 0.24 C0.265 0.12 0.29 0 0.32 0 L1 0 L1 1 L0 1 Z";

const TYPE_LABELS: Record<BottomNavigationPlusProps["type"], string> = {
  ads: "آگهی",
  land: "محصول",
  video: "ویدیو",
};

const HINT_ROUTES: Record<BottomNavigationPlusProps["type"], string> = {
  land: "/setting/rules",
  ads: "/setting/rules",
  video: "/fun/user",
};

const NEW_ITEM_ROUTES: Record<BottomNavigationPlusProps["type"], string> = {
  land: "/land/new",
  ads: "/ads/new",
  video: "/fun/user",
};

const resolvePlusLabel = (pathname: string, isDetailsMode: boolean) => {
  if (isDetailsMode) return "تماس";
  if (pathname.startsWith("/products") || pathname.startsWith("/land")) return "ثبت محصول";
  if (pathname.startsWith("/ads")) return "ثبت آگهی";
  if (pathname.startsWith("/videos")) return "بارگزاری ویدیو شما";
  return "ثبت";
};

export const BottomNavigationPlus = ({
  type,
  dark = false,
  details,
  onPlusClick,
  plusIcon,
  onFabOpenChange,
  videoIcon = false,
  visible = true,
  maxWidth = "max-w-md",
  reserveSpace = true,
}: BottomNavigationPlusProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const [fabOpen, setFabOpen] = useState(false);
  const hasMounted = useHasMounted();
  const token = hasMounted ? getAuthToken() : undefined;

  const { data: unseenMessages = null } = useQuery({
    queryKey: ["chatrooms", "unseen", token],
    queryFn: () => getUnseenMessages(token as string),
    enabled: Boolean(token),
  });

  const isDetailsMode = details === true && typeof onPlusClick === "function";
  const typeLabel = TYPE_LABELS[type];
  const plusButtonLabel = resolvePlusLabel(pathname ?? "", isDetailsMode);

  const navItems = useMemo<TabItem[]>(() => BOTTOM_NAV_PLUS_TAB_ITEMS, []);

  useEffect(() => {
    onFabOpenChange?.(fabOpen);
  }, [fabOpen, onFabOpenChange]);

  useEffect(() => {
    if (!visible) {
      setFabOpen(false);
    }
  }, [visible]);

  const getBadgeCount = (badgeKey?: string) => {
    if (badgeKey === "unseen-messages") {
      return unseenMessages;
    }
    return null;
  };

  const handleCreateNew = useCallback(() => {
    const primaryAction = DEFAULT_HUB_ACTIONS.find((action) =>
      type === "land" ? action.id === "product" : type === "ads" ? action.id === "ad" : false,
    );
    const targetHref = primaryAction?.href ?? NEW_ITEM_ROUTES[type];

    if (primaryAction?.requiresAuth && !token) {
      router.push(primaryAction.authRedirectHref ?? "/auth/signin");
      return;
    }

    router.push(targetHref);
    setFabOpen(false);
  }, [router, token, type]);

  const handleHint = useCallback(() => {
    router.push(HINT_ROUTES[type]);
    setFabOpen(false);
  }, [router, type]);

  return (
    <>
      <LeftNavNotchClip />

      {!isDetailsMode && fabOpen && visible ? (
        <button
          type="button"
          aria-label="بستن منو"
          className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
          style={{ zIndex: Z_INDEX.mobileTabBar - 4 }}
          onClick={() => setFabOpen(false)}
        />
      ) : null}

      <nav
        className={cn(
          "fixed inset-x-0 bottom-0 w-full",
          "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform",
          visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[115%] opacity-0",
        )}
        style={{ zIndex: Z_INDEX.mobileTabBar }}
        dir="ltr"
        aria-hidden={!visible}
      >
        <div className={cn("relative mx-auto h-16 w-full", maxWidth)}>
          <div
            className={cn(
              "u-notch-left absolute inset-0 shadow-2xl backdrop-blur-3xl",
              dark ? "bg-gray-700" : "bg-[#008f39]",
            )}
            style={{ zIndex: Z_INDEX.mobileTabBar + 1 }}
          />

          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{ zIndex: Z_INDEX.mobileTabBar + 2 }}
            viewBox="0 0 1 1"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              d={LEFT_NOTCH_BORDER_PATH}
              fill="none"
              stroke={dark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.12)"}
              strokeWidth="1.7"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {!isDetailsMode && fabOpen ? (
            <div
              className="absolute bottom-[5.5rem] left-[31.5%] z-[220] flex min-w-[140px] -translate-x-1/2 flex-col gap-1"
              dir="rtl"
              aria-hidden={!fabOpen}
            >
              <button
                type="button"
                onClick={handleCreateNew}
                className="flex items-center justify-end gap-x-2 rounded-xl px-3 py-2.5 text-right text-sm font-semibold text-white transition-colors"
              >
                ثبت {typeLabel} جدید
                <CirclePlus size={22} className="text-newreezGreen" />
              </button>
              {type !== "video" ? (
                <button
                  type="button"
                  onClick={handleHint}
                  className="flex items-center justify-end gap-x-2 rounded-xl px-3 py-2.5 text-right text-sm font-semibold text-white transition-colors"
                >
                  راهنمای ثبت {typeLabel}
                  <Info size={22} className="text-newreezGreen" />
                </button>
              ) : null}
            </div>
          ) : null}

          <button
            type="button"
            onClick={isDetailsMode ? onPlusClick : () => setFabOpen((value) => !value)}
            className={cn(
              "absolute bottom-8 left-[18%] z-[210] flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full text-white transition-all duration-300 active:scale-95",
              !isDetailsMode && fabOpen ? "rotate-45 !bg-gray-400" : "bg-[#008c45]",
            )}
            style={{
              boxShadow: "0 8px 15px rgba(0,0,0,0.25), 0 3px 6px rgba(0,0,0,0.12)",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            {!isDetailsMode && !videoIcon ? <Plus className="h-7 w-7 text-[#f9d600]" /> : null}
            {videoIcon ? <AiOutlineVideoCameraAdd size={20} /> : null}
            {isDetailsMode ? (plusIcon ?? <Phone className="h-7 w-7 text-[#f9d600]" />) : null}
          </button>

          {plusButtonLabel ? (
            <span
              className="absolute bottom-2 left-[18%] z-[211] max-w-[26%] -translate-x-1/2 truncate text-center text-[9px] font-bold text-[#f9d600] sm:text-[10px]"
              dir="rtl"
              title={plusButtonLabel}
            >
              {plusButtonLabel}
            </span>
          ) : null}

          <div className="pointer-events-none relative z-[200] flex h-full min-w-0 items-center overflow-x-hidden px-1 sm:px-3">
            <div className="w-[27%] shrink-0" />

            <div
              className="pointer-events-auto flex min-w-0 flex-1 items-center justify-around gap-0"
              dir="rtl"
            >
              {navItems.map((item) => (
                <TabBarItem
                  key={item.id}
                  item={item}
                  active={pathname === item.href}
                  badgeCount={getBadgeCount(item.badgeKey)}
                />
              ))}
            </div>
          </div>
        </div>
      </nav>

      {reserveSpace ? <div className="h-16" aria-hidden /> : null}
    </>
  );
};
