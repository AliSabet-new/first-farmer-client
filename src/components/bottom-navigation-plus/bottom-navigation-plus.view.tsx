"use client";

import { CirclePlus, Info, Phone, Plus } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AiOutlineVideoCameraAdd } from "react-icons/ai";

import { LeftNavNotchClip } from "@/components/icons/left-nav-notch-clip";
import { DEFAULT_HUB_ACTIONS, BOTTOM_NAV_PLUS_TAB_ITEMS } from "@/components/mobile-tab-bar/config";
import {
  BOTTOM_NAV_FAB_BOTTOM_CLASS,
  BOTTOM_NAV_FAB_LABEL_CLASS,
  BOTTOM_NAV_FAB_SHADOW,
  BOTTOM_NAV_FAB_SIZE_CLASS,
  BOTTOM_NAV_HEIGHT_CLASS,
  BOTTOM_NAV_LABEL_BOTTOM_CLASS,
  BOTTOM_NAV_NOTCH_STROKE,
  BOTTOM_NAV_NOTCH_STROKE_DARK,
  BOTTOM_NAV_RESERVE_CLASS,
  BOTTOM_NAV_SURFACE_CLASS,
  BOTTOM_NAV_SURFACE_DARK_CLASS,
} from "@/components/mobile-tab-bar/constants";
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
          className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
          style={{ zIndex: Z_INDEX.mobileTabBar - 4 }}
          onClick={() => setFabOpen(false)}
        />
      ) : null}

      <nav
        className={cn(
          "fixed inset-x-0 bottom-0 w-full pb-[env(safe-area-inset-bottom,0px)]",
          "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform",
          visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[115%] opacity-0",
        )}
        style={{ zIndex: Z_INDEX.mobileTabBar }}
        dir="ltr"
        aria-hidden={!visible}
      >
        <div className={cn("relative mx-auto w-full", BOTTOM_NAV_HEIGHT_CLASS, maxWidth)}>
          <div
            className={cn(
              "u-notch-left absolute inset-0",
              dark ? BOTTOM_NAV_SURFACE_DARK_CLASS : BOTTOM_NAV_SURFACE_CLASS,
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
              stroke={dark ? BOTTOM_NAV_NOTCH_STROKE_DARK : BOTTOM_NAV_NOTCH_STROKE}
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {!isDetailsMode && fabOpen ? (
            <div
              className="absolute bottom-[4.35rem] left-[31.5%] z-[220] flex min-w-[136px] -translate-x-1/2 flex-col gap-0.5 rounded-xl border border-white/15 bg-[#008c45]/96 p-1 shadow-lg backdrop-blur-md"
              dir="rtl"
              aria-hidden={!fabOpen}
            >
              <button
                type="button"
                onClick={handleCreateNew}
                className="flex items-center justify-end gap-x-2 rounded-lg px-2.5 py-2 text-right text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                ثبت {typeLabel} جدید
                <CirclePlus size={16} className="text-white/90" strokeWidth={2.25} />
              </button>
              {type !== "video" ? (
                <button
                  type="button"
                  onClick={handleHint}
                  className="flex items-center justify-end gap-x-2 rounded-lg px-2.5 py-2 text-right text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  راهنمای ثبت {typeLabel}
                  <Info size={16} className="text-white/90" strokeWidth={2.25} />
                </button>
              ) : null}
            </div>
          ) : null}

          <button
            type="button"
            onClick={isDetailsMode ? onPlusClick : () => setFabOpen((value) => !value)}
            className={cn(
              "absolute left-[18%] z-[210] flex -translate-x-1/2 items-center justify-center rounded-full bg-primary text-white ring-2 ring-white/25 transition-transform duration-150 active:scale-95",
              BOTTOM_NAV_FAB_BOTTOM_CLASS,
              BOTTOM_NAV_FAB_SIZE_CLASS,
              !isDetailsMode && fabOpen && "rotate-45 opacity-90",
              BOTTOM_NAV_FAB_SHADOW,
            )}
            style={{ WebkitTapHighlightColor: "transparent" }}
          >
            {!isDetailsMode && !videoIcon ? (
              <Plus className="size-5" strokeWidth={2.25} />
            ) : null}
            {videoIcon ? <AiOutlineVideoCameraAdd size={18} /> : null}
            {isDetailsMode ? (
              plusIcon ?? <Phone className="size-[18px] text-white" strokeWidth={2.25} />
            ) : null}
          </button>

          {plusButtonLabel ? (
            <span
              className={cn(
                "absolute left-[18%] z-[211] max-w-[24%] -translate-x-1/2 truncate text-center",
                BOTTOM_NAV_LABEL_BOTTOM_CLASS,
                BOTTOM_NAV_FAB_LABEL_CLASS,
              )}
              dir="rtl"
              title={plusButtonLabel}
            >
              {plusButtonLabel}
            </span>
          ) : null}

          <div className="pointer-events-none relative z-[200] flex h-full min-w-0 items-center overflow-x-hidden px-1">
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

      {reserveSpace ? <div className={BOTTOM_NAV_RESERVE_CLASS} aria-hidden /> : null}
    </>
  );
};
