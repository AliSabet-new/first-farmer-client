"use client";

import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";

import { useNavigateBack } from "@/hooks/use-navigate-back";

import { isMobileTabBarHidden } from "@/components/mobile-tab-bar/hidden-paths";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { cn } from "@/lib/utils";

type InfoPageShellProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  showTabBar?: boolean;
  backHref?: string;
  className?: string;
  contentClassName?: string;
  fixedHeader?: boolean;
};

export const InfoPageShell = ({
  title,
  subtitle,
  children,
  showTabBar = false,
  backHref,
  className,
  contentClassName,
  fixedHeader = false,
}: InfoPageShellProps) => {
  const pathname = usePathname();
  const goBack = useNavigateBack(backHref ?? "/");
  const tabBarVisible = showTabBar && !isMobileTabBarHidden(pathname);

  return (
    <div
      className={cn(
        "mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30",
        subtitle ? "[--info-page-header-height:4.25rem]" : "[--info-page-header-height:3.75rem]",
        tabBarVisible ? "pb-28" : "pb-6",
        className,
      )}
      dir="rtl"
    >
      <header
        className={cn(
          "z-30 border-b border-border bg-background/95 backdrop-blur",
          fixedHeader
            ? "fixed top-0 left-1/2 w-full max-w-md -translate-x-1/2"
            : "sticky top-0",
        )}
      >
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 text-center">
            <h1 className="truncate text-sm font-bold text-foreground">{title}</h1>
            {subtitle ? (
              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
          <div aria-hidden />
        </div>
      </header>

      <main
        className={cn(
          "min-w-0 space-y-4 px-4 py-5",
          fixedHeader && "pt-[var(--info-page-header-height)]",
          contentClassName,
        )}
      >
        {children}
      </main>

      {tabBarVisible ? <MobileTabBarWithSuspense /> : null}
    </div>
  );
};
