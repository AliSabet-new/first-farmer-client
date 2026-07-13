"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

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
import { useSidebar } from "@/store/use-sidebar";

import type { AppHeaderProps } from "@/components/app-header/types";

export const AppHeader = ({
  showHeader = true,
  leadingType = "logo",
  backHref = "/",
  maxWidth = APP_HEADER_DEFAULTS.maxWidth,
  className,
  showFloatingSupportOnHome = true,
}: AppHeaderProps) => {
  const pathname = usePathname();
  const setIsFloatNavVisible = useFloatNav((state) => state.setIsVisible);
  const { isScrollingDown } = useScrollDirection();
  const isSidebarOpen = useSidebar((state) => state.isOpen);
  const openSidebar = useSidebar((state) => state.open);
  const closeSidebar = useSidebar((state) => state.close);
  const toggleSidebar = useSidebar((state) => state.toggle);
  // Drawer open-state is kept in local state (not the URL) so that navigating
  // away from an open drawer doesn't leave a "?open=true" history entry that
  // would re-open the drawer when the user presses back.
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const isAuthenticated = useIsAuthenticated();

  useEffect(() => {
    const shouldHideOverlay = isSupportOpen || isSearchOpen;
    setIsFloatNavVisible(!shouldHideOverlay);

    return () => {
      setIsFloatNavVisible(true);
    };
  }, [isSearchOpen, isSupportOpen, setIsFloatNavVisible]);

  useEffect(() => {
    closeSidebar();
    setIsSupportOpen(false);
    setIsSearchOpen(false);
  }, [pathname, closeSidebar]);

  const showFloatingSupport =
    showFloatingSupportOnHome &&
    pathname === "/" &&
    !isSearchOpen &&
    isScrollingDown;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[200] w-full">
        <div
          className={cn(
            "mx-auto w-full bg-background/95 backdrop-blur-md",
            leadingType === "search" ? "px-2 py-2" : "px-2 py-3",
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
            onMenuOpen={toggleSidebar}
          />
        </div>
      </div>

      <SidebarDrawer
        open={isSidebarOpen}
        onOpenChange={(open) => {
          if (open) {
            openSidebar();
            return;
          }
          closeSidebar();
        }}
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
