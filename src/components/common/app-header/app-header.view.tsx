"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { parseAsBoolean, useQueryState } from "nuqs";

import { FloatingSupportButton } from "@/components/common/app-header/components/floating-support-button";
import { HeaderBar } from "@/components/common/app-header/components/header-bar";
import { SearchDrawer } from "@/components/common/app-header/components/search-drawer";
import { SidebarDrawer } from "@/components/common/app-header/components/sidebar-drawer";
import { WelcomeDrawer } from "@/components/common/app-header/components/welcome-drawer";
import { APP_HEADER_DEFAULTS } from "@/components/common/app-header/config";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import { cn } from "@/lib/utils";
import { useFloatNav } from "@/store/use-float-nav";

import type { AppHeaderProps } from "@/components/common/app-header/types";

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
  const previousPathnameRef = useRef(pathname);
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
  const hasMounted = useHasMounted();
  const isAuthenticated = useIsAuthenticated();

  useEffect(() => {
    const shouldHideOverlay = isSupportOpen || isSearchOpen;
    setIsFloatNavVisible(!shouldHideOverlay);

    return () => {
      setIsFloatNavVisible(true);
    };
  }, [isSearchOpen, isSupportOpen, setIsFloatNavVisible]);

  useEffect(() => {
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
            isMenuOpen={hasMounted && isSidebarOpen}
            onMenuOpen={() => setIsSidebarOpen(!isSidebarOpen)}
          />
        </div>
      </div>

      <SidebarDrawer
        open={isSidebarOpen}
        onOpenChange={setIsSidebarOpen}
      />
      <WelcomeDrawer
        open={isSupportOpen}
        onOpenChange={setIsSupportOpen}
      />
      <SearchDrawer
        open={isSearchOpen}
        onOpenChange={setIsSearchOpen}
      />

      {showFloatingSupport && (
        <FloatingSupportButton
          isOpen={hasMounted && isSupportOpen}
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
