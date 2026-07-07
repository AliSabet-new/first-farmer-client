"use client";

import { useMyProducts } from "@/features/profile/listings/api/use-my-products.api";
import { MyListingCard } from "@/features/profile/listings/components/my-listing-card.view";
import {
  ProfileListingsEmpty,
  ProfileListingsLoadMore,
  ProfileListingsShell,
  ProfileListingsSkeleton,
} from "@/features/profile/listings/components/profile-listings-shell.view";

export const ProfileProductsPageView = () => {
  const { items, isInitialLoading, isEmpty, canLoadMore, isFetchingNextPage, fetchNextPage } =
    useMyProducts();

  return (
    <ProfileListingsShell
      title="محصولات من"
      subtitle="مدیریت محصولات ثبت‌شده"
      newHref="/products/new"
      newLabel="ثبت محصول جدید"
    >
      {isInitialLoading ? <ProfileListingsSkeleton /> : null}

      {!isInitialLoading && isEmpty ? (
        <ProfileListingsEmpty
          title="هنوز محصولی ثبت نکرده‌اید"
          description="محصول کشاورزی خود را ثبت کنید تا در بازار اول‌کشاورز دیده شود."
          actionHref="/products/new"
          actionLabel="ثبت اولین محصول"
        />
      ) : null}

      {!isInitialLoading && items.length > 0 ? (
        <div className="space-y-3">
          <p className="px-1 text-xs text-muted-foreground">
            {items.length.toLocaleString("fa-IR")} مورد
          </p>
          {items.map((item) => (
            <MyListingCard key={item.id} item={item} href={`/profile/products/${item.id}`} />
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
