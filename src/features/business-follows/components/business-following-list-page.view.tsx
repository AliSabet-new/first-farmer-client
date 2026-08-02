"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  ChevronRight,
  Loader2,
  MapPin,
  UserCheck,
  UserPlus,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFollowingBusinessesList } from "@/features/business-follows/api/use-business-follow-list.api";
import { useFollowBusiness } from "@/features/business-follows/api/use-follow-business.api";
import type { BusinessFollowBusiness } from "@/features/business-follows/api/business-follows.types";
import { useProfile } from "@/features/profile/api/use-profile.api";
import {
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { cn } from "@/lib/utils";

type BusinessFollowingListPageViewProps = {
  userId?: number;
  title?: string;
  showTabs?: boolean;
  peopleHref?: string;
};

const BusinessRow = ({
  business,
  backlink,
}: {
  business: BusinessFollowBusiness;
  backlink: string;
}) => {
  const { isFollowing, isPending, isOwner, toggle } = useFollowBusiness(business.id, {
    backlink,
    ownerUserId: business.ownerUserId,
    initialFollowing: true,
  });
  const logoUrl = resolveStorageUrl(
    business.media?.displayLogoUrl || business.media?.logoUrl || business.logoPath,
  );
  const location = [business.cityName, business.provinceName].filter(Boolean).join("، ");
  const name = business.name?.trim() || "فروشگاه";

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Link href={`/businesses/${business.slug}`} className="shrink-0">
        <Avatar className="size-11 rounded-2xl">
          {logoUrl ? (
            <AvatarImage src={logoUrl} alt="" className="object-cover" />
          ) : null}
          <AvatarFallback className="rounded-2xl bg-primary/10 text-sm font-bold text-primary">
            {profileInitials({ firstName: name })}
          </AvatarFallback>
        </Avatar>
      </Link>
      <Link href={`/businesses/${business.slug}`} className="min-w-0 flex-1 text-right">
        <span className="inline-flex max-w-full items-center gap-1">
          <span className="truncate text-sm font-semibold text-foreground">{name}</span>
          {business.trustLevel >= 2 ? (
            <BadgeCheck className="size-3.5 shrink-0 text-secondary" />
          ) : null}
        </span>
        {location ? (
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
            <MapPin className="size-3 opacity-70" />
            <span className="truncate">{location}</span>
          </p>
        ) : (
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
            <Building2 className="size-3 opacity-70" />
            فروشگاه
          </p>
        )}
      </Link>
      {!isOwner ? (
        <Button
          type="button"
          size="sm"
          disabled={isPending}
          onClick={toggle}
          variant={isFollowing ? "outline" : "default"}
          className={cn(
            "shrink-0 gap-1 rounded-xl",
            isFollowing && "border-primary/30 text-primary",
          )}
        >
          {isFollowing ? <UserCheck className="size-3.5" /> : <UserPlus className="size-3.5" />}
          {isFollowing ? "دنبال‌شده" : "دنبال کردن"}
        </Button>
      ) : null}
    </div>
  );
};

export const BusinessFollowingListPageView = ({
  userId,
  title = "کسب و کارهای دنبال‌شده",
  showTabs = false,
  peopleHref,
}: BusinessFollowingListPageViewProps) => {
  const goBack = useNavigateBack("/profile");
  const backlink =
    userId != null ? `/users/${userId}/following?tab=businesses` : "/profile/following?tab=businesses";
  const { data: profile, isLoading: isProfileLoading } = useProfile();
  const isAuthenticated = Boolean(profile?.id);

  useEffect(() => {
    if (!isProfileLoading && !isAuthenticated) {
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(backlink)}`;
    }
  }, [backlink, isAuthenticated, isProfileLoading]);

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFollowingBusinessesList({ userId, enabled: isAuthenticated });

  const items = data?.pages.flatMap((page) => page.data) ?? [];
  const peopleLink =
    peopleHref ??
    (userId != null ? `/users/${userId}/following?tab=people` : "/profile/following?tab=people");

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-muted/30 pb-10" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border bg-background">
        <div className="flex items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex size-9 items-center justify-center rounded-xl text-muted-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="text-base font-bold text-foreground">{title}</h1>
        </div>
        {showTabs ? (
          <div className="mx-3 mb-3 grid grid-cols-2 gap-1 rounded-2xl bg-black/[0.035] p-1">
            <Link
              href={peopleLink}
              className="rounded-xl py-2 text-center text-[12px] font-bold text-muted-foreground transition hover:text-foreground"
            >
              افراد
            </Link>
            <span className="rounded-xl bg-background py-2 text-center text-[12px] font-bold text-foreground shadow-sm">
              کسب و کارها
            </span>
          </div>
        ) : null}
      </header>

      {isProfileLoading || isLoading ? (
        <div className="space-y-2 p-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <p className="px-4 py-10 text-center text-sm text-muted-foreground">
          خطا در دریافت لیست
        </p>
      ) : items.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-muted-foreground">
          هنوز کسب و کاری دنبال نشده
        </p>
      ) : (
        <div className="divide-y divide-border overflow-hidden border-y border-border bg-card">
          {items.map((item) => (
            <BusinessRow
              key={`business-following-${item.id}`}
              business={item.business}
              backlink={backlink}
            />
          ))}
        </div>
      )}

      {hasNextPage ? (
        <div className="flex justify-center px-4 py-4">
          <Button
            type="button"
            variant="outline"
            disabled={isFetchingNextPage}
            onClick={() => void fetchNextPage()}
            className="rounded-xl"
          >
            {isFetchingNextPage ? <Loader2 className="size-4 animate-spin" /> : "بیشتر"}
          </Button>
        </div>
      ) : null}
    </div>
  );
};
