"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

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
};

export const InfoPageShell = ({
  title,
  subtitle,
  children,
  showTabBar = true,
  backHref,
  className,
  contentClassName,
}: InfoPageShellProps) => {
  const router = useRouter();

  const handleBack = () => {
    if (backHref) {
      router.push(backHref);
      return;
    }
    router.back();
  };

  return (
    <div
      className={cn(
        "mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30",
        showTabBar ? "pb-28" : "pb-6",
        className,
      )}
      dir="rtl"
    >
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={handleBack}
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

      <main className={cn("min-w-0 space-y-4 px-4 py-5", contentClassName)}>{children}</main>

      {showTabBar ? <MobileTabBarWithSuspense /> : null}
    </div>
  );
};
