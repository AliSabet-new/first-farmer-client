"use client";

import { ChevronRight, Menu } from "lucide-react";

import { AppLogo } from "@/components/app-logo";
import { Link } from "@/components/link";
import { NotificationBell } from "@/components/notification-bell";
import { Button } from "@/components/ui/button";
import { LandingSearchBar } from "@/features/home/components/landing-search-bar";

import type { HeaderBarProps } from "@/components/app-header/components/header-bar/types";

export const HeaderBar = ({
  showHeader,
  leadingType,
  backHref = "/",
  isAuthenticated,
  onMenuOpen,
}: HeaderBarProps) => {
  if (!showHeader) {
    return null;
  }

  if (leadingType === "search") {
    return (
      <div className="flex items-center gap-1.5 px-1" dir="rtl">
        <LandingSearchBar compact className="min-w-0 flex-1" />
        <div className="flex shrink-0 items-center gap-1.5">
          {isAuthenticated ? <NotificationBell /> : null}
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onMenuOpen}
            className="size-10 shrink-0 rounded-full p-0 [&_svg]:size-5"
            aria-label="منو"
          >
            <Menu className="size-5" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between px-3" dir="rtl">
      <div className="shrink-0">
        {leadingType === "logo" ? (
          <AppLogo />
        ) : (
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="size-10 rounded-full"
          >
            <Link href={backHref} backButton aria-label="بازگشت">
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        {isAuthenticated && <NotificationBell />}
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onMenuOpen}
          className="size-10 shrink-0 rounded-full p-0 [&_svg]:size-5"
          aria-label="منو"
        >
          <Menu className="size-5" />
        </Button>
      </div>
    </div>
  );
};
