"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { parseAsBoolean, useQueryState } from "nuqs";

import { SupportFab } from "@/components/app-header/components/support-fab";
import { HeaderBar } from "@/components/app-header/components/header-bar";
import { SearchDrawer } from "@/components/app-header/components/search-drawer";
import { SidebarDrawer } from "@/components/app-header/components/sidebar-drawer";
import { SupportDrawer } from "@/components/app-header/components/support-drawer";
import { APP_HEADER_DEFAULTS } from "@/components/app-header/config";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import { cn } from "@/lib/utils";
import { useFloatNav } from "@/store/use-float-nav";

import type { AppHeaderProps } from "@/components/app-header/types";

export const AppHeader = ({
  showHeader = true,
  leadingType = "logo",
  backHref = "/",
  searchQueryKey = APP_HEADER_DEFAULTS.searchQueryKey,
  maxWidth = APP_HEADER_DEFAULTS.maxWidth,
  className,
  showFloatingSupportOnHome = true,
}: AppHeaderProps) => {
  const pathname = usePathname();
  const previousPathnameRef = useRef<string | null>(null);
  const setIsFloatNavVisible = useFloatNav((state) => state.setIsVisible);
  const { isScrollingDown } = useScrollDirection();
  const [isSidebarOpen, setIsSidebarOpen] = useQueryState(
    "menuOpen",
    parseAsBoolean.withDefault(false).withOptions({ history: "push" }),
  );
  const [isSupportOpen, setIsSupportOpen] = useQueryState(
    "supportOpen",
    parseAsBoolean.withDefault(false).withOptions({ history: "push" }),
  );
  const [isSearchOpen, setIsSearchOpen] = useQueryState(
    searchQueryKey,
    parseAsBoolean.withDefault(false).withOptions({ history: "push" }),
  );
  const isAuthenticated = useIsAuthenticated();

  useEffect(() => {
    const shouldHideOverlay = isSupportOpen || isSearchOpen;
    setIsFloatNavVisible(!shouldHideOverlay);

    return () => {
      setIsFloatNavVisible(true);
    };
  }, [isSearchOpen, isSupportOpen, setIsFloatNavVisible]);

  useEffect(() => {
    if (!pathname) {
      return;
    }

    if (previousPathnameRef.current === null) {
      previousPathnameRef.current = pathname;
      return;
    }

    if (previousPathnameRef.current !== pathname) {
      setIsSidebarOpen(false);
      setIsSupportOpen(false);
      previousPathnameRef.current = pathname;
    }
  }, [pathname, setIsSidebarOpen, setIsSupportOpen]);

  const showFloatingSupport =
    showFloatingSupportOnHome &&
    pathname === "/" &&
    !isSearchOpen &&
    isScrollingDown;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-200 w-full">
        <div
          className={cn(
            "mx-auto w-full bg-background px-2 py-3",
            maxWidth,
            className,
          )}
        >
          <HeaderBar
            showHeader={showHeader}
            leadingType={leadingType}
            backHref={backHref}
            isAuthenticated={isAuthenticated}
            isMenuOpen={isSidebarOpen}
            onMenuOpen={() => setIsSidebarOpen(!isSidebarOpen)}
          />
        </div>
      </div>

      <SidebarDrawer
        open={isSidebarOpen}
        onOpenChange={setIsSidebarOpen}
      />
      <SupportDrawer
        open={isSupportOpen}
        onOpenChange={setIsSupportOpen}
      />
      <SearchDrawer
        open={isSearchOpen}
        onOpenChange={setIsSearchOpen}
      />

      {showFloatingSupport && (
        <SupportFab
          isOpen={isSupportOpen}
          maxWidth={maxWidth}
          onOpenWelcome={() => setIsSupportOpen(!isSupportOpen)}
        />
      )}
    </>
  );
};

export const AppHeaderWithSuspense = (props: AppHeaderProps) => {
  return (
    <Suspense fallback={null}>
      <AppHeader {...props} />
    </Suspense>
  );
};
