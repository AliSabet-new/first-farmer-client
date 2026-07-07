"use client";

import { useMyAds } from "@/features/profile/listings/api/use-my-ads.api";
import { MyListingCard } from "@/features/profile/listings/components/my-listing-card.view";
import {
  ProfileListingsEmpty,
  ProfileListingsLoadMore,
  ProfileListingsShell,
  ProfileListingsSkeleton,
} from "@/features/profile/listings/components/profile-listings-shell.view";

export const ProfileAdsPageView = () => {
  const { items, isInitialLoading, isEmpty, canLoadMore, isFetchingNextPage, fetchNextPage } =
    useMyAds();

  return (
    <ProfileListingsShell
      title="آگهی‌های من"
      subtitle="مدیریت آگهی‌های ثبت‌شده"
      newHref="/ads/new"
      newLabel="ثبت آگهی جدید"
    >
      {isInitialLoading ? <ProfileListingsSkeleton /> : null}

      {!isInitialLoading && isEmpty ? (
        <ProfileListingsEmpty
          title="هنوز آگهی‌ای ثبت نکرده‌اید"
          description="آگهی کشاورزی خود را ثبت کنید تا در بخش آگهی‌های اول‌کشاورز نمایش داده شود."
          actionHref="/ads/new"
          actionLabel="ثبت اولین آگهی"
        />
      ) : null}

      {!isInitialLoading && items.length > 0 ? (
        <div className="space-y-3">
          <p className="px-1 text-xs text-muted-foreground">
            {items.length.toLocaleString("fa-IR")} مورد
          </p>
          {items.map((item) => (
            <MyListingCard key={item.id} item={item} href={`/profile/ads/${item.id}`} />
          ))}
          <ProfileListingsLoadMore
            canLoadMore={canLoadMore}
            isLoading={isFetchingNextPage}
            onLoadMore={() => fetchNextPage()}
          />
        </div>
      ) : null}
    </ProfileListingsShell>
  );
};
