"use client";

import { useRouter } from "next/navigation";
import { ChevronRight, Plus } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

type ProfileListingsShellProps = {
  title: string;
  subtitle: string;
  newHref: string;
  newLabel: string;
  backHref?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
};

export const ProfileListingsShell = ({
  title,
  subtitle,
  newHref,
  newLabel,
  backHref = "/profile",
  children,
  footer,
  className,
}: ProfileListingsShellProps) => {
  const router = useRouter();
  const goBack = useNavigateBack(backHref ?? "/profile");

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md bg-muted/30 pb-28 [--profile-listings-header-height:4.25rem]"
      dir="rtl"
    >
      <header
        className="fixed inset-x-0 top-0 z-20 mx-auto w-full max-w-md border-b border-border bg-background/95 backdrop-blur"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 text-center">
            <h1 className="truncate text-sm font-bold text-foreground">{title}</h1>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{subtitle}</p>
          </div>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-9 shrink-0 rounded-full text-primary hover:bg-primary/10"
            onClick={() => router.push(newHref)}
            aria-label={newLabel}
          >
            <Plus className="size-5" />
          </Button>
        </div>
      </header>

      <main className={cn("min-w-0 space-y-3 px-4 py-4 pt-[calc(var(--profile-listings-header-height)+1rem)]", className)}>
        {children}
      </main>

      {footer}
      <MobileTabBarWithSuspense />
    </div>
  );
};

export const ProfileListingsSkeleton = () => (
  <div className="space-y-3">
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index} className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-2.5">
        <Skeleton className="size-16 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

type ProfileListingsEmptyProps = {
  title: string;
  description: string;
  actionHref: string;
  actionLabel: string;
};

export const ProfileListingsEmpty = ({
  title,
  description,
  actionHref,
  actionLabel,
}: ProfileListingsEmptyProps) => {
  const router = useRouter();

  return (
    <section className="rounded-3xl border border-dashed border-border bg-card px-5 py-10 text-center shadow-sm">
      <h2 className="text-base font-bold text-foreground">{title}</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-muted-foreground">{description}</p>
      <Button
        type="button"
        className="mt-5 rounded-2xl px-6"
        onClick={() => router.push(actionHref)}
      >
        {actionLabel}
      </Button>
    </section>
  );
};

type ProfileListingsLoadMoreProps = {
  canLoadMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
};

export const ProfileListingsLoadMore = ({
  canLoadMore,
  isLoading,
  onLoadMore,
}: ProfileListingsLoadMoreProps) => {
  if (!canLoadMore && !isLoading) return null;

  return (
    <div className="pt-1">
      <Button
        type="button"
        variant="outline"
        className="w-full rounded-2xl"
        disabled={isLoading}
        onClick={onLoadMore}
      >
        {isLoading ? "در حال بارگذاری..." : "نمایش بیشتر"}
      </Button>
    </div>
  );
};
