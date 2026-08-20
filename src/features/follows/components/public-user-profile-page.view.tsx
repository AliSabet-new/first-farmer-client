"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, ChevronRight, UserCheck, UserPlus } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AdGridCard } from "@/features/ads/components/ad-grid-card";
import { useClassifiedFeed } from "@/features/ads/api/use-classified-feed.api";
import { useFollowUser } from "@/features/follows/api/use-follow-user.api";
import { usePublicUserProfile } from "@/features/follows/api/use-follow-list.api";
import { ProductListCard } from "@/features/products/components/product-list-card";
import { useProductFeed } from "@/features/products/api/use-product-feed.api";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { cn } from "@/lib/utils";

type PublicUserProfilePageViewProps = {
  userId: number;
};

type TabId = "products" | "ads";

export const PublicUserProfilePageView = ({ userId }: PublicUserProfilePageViewProps) => {
  const router = useRouter();
  const goBack = useNavigateBack("/profile");
  const backlink = `/users/${userId}`;
  const [tab, setTab] = useState<TabId>("products");

  const { data: profile, isLoading, isError } = usePublicUserProfile(userId);
  const { isFollowing, isPending, isSelf, toggle } = useFollowUser(
    userId,
    backlink,
    profile?.isFollowing,
  );

  const productFilters = useMemo(() => ({ userId }), [userId]);
  const adFilters = useMemo(() => ({ userId }), [userId]);

  const products = useProductFeed(productFilters);
  const ads = useClassifiedFeed(adFilters);

  useEffect(() => {
    if (profile?.isOwnProfile) router.replace("/profile");
  }, [profile?.isOwnProfile, router]);

  if (isLoading && !profile) {
    return (
      <div className="mx-auto min-h-dvh max-w-md bg-background px-4 py-4" dir="rtl">
        <Skeleton className="mb-6 h-9 w-20" />
        <div className="flex items-center gap-3">
          <Skeleton className="size-14 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div
        className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-6 text-center"
        dir="rtl"
      >
        <p className="font-semibold text-foreground">کاربر یافت نشد</p>
        <Button type="button" variant="outline" size="sm" onClick={goBack}>
          بازگشت
        </Button>
      </div>
    );
  }

  if (profile.isOwnProfile) return null;

  const displayName = profileDisplayName(profile);
  const avatarUrl = resolveStorageUrl(profile.avatar);
  const activeFeed = tab === "products" ? products : ads;

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-background pb-10" dir="rtl">
      <header className="flex items-center gap-2 border-b border-border px-3 py-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground"
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </button>
        <h1 className="text-sm font-semibold text-foreground">پروفایل</h1>
      </header>

      <div className="px-4 py-5">
        <div className="flex items-center gap-3">
          <Avatar className="size-14">
            {avatarUrl ? <AvatarImage src={avatarUrl} alt="" className="object-cover" /> : null}
            <AvatarFallback className="bg-muted text-base font-semibold text-muted-foreground">
              {profileInitials(profile)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <p className="truncate text-base font-semibold text-foreground">{displayName}</p>
              {profile.isVerified ? (
                <BadgeCheck className="size-4 shrink-0 text-secondary" aria-label="تأیید شده" />
              ) : null}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {profile.responseStatus === "BUSY" ? "مشغول" : "در دسترس"}
            </p>
          </div>

          {!isSelf ? (
            <Button
              type="button"
              size="sm"
              disabled={isPending}
              onClick={toggle}
              variant={isFollowing ? "outline" : "default"}
              className="h-9 shrink-0 rounded-lg px-3 text-xs"
            >
              {isFollowing ? <UserCheck className="size-3.5" /> : <UserPlus className="size-3.5" />}
              {isFollowing ? "دنبال‌شده" : "دنبال کردن"}
            </Button>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-around border-y border-border py-3 text-center text-xs text-muted-foreground">
          <button type="button" onClick={() => setTab("products")} className="hover:text-foreground">
            <p className="text-sm font-semibold tabular-nums text-foreground">
              {profile.stats.productsCount.toLocaleString("fa-IR")}
            </p>
            <p className="mt-0.5">محصولات</p>
          </button>
          <button type="button" onClick={() => setTab("ads")} className="hover:text-foreground">
            <p className="text-sm font-semibold tabular-nums text-foreground">
              {profile.stats.adsCount.toLocaleString("fa-IR")}
            </p>
            <p className="mt-0.5">آگهی‌ها</p>
          </button>
          <Link href={`/users/${userId}/followers`} className="hover:text-foreground">
            <p className="text-sm font-semibold tabular-nums text-foreground">
              {profile.stats.followersCount.toLocaleString("fa-IR")}
            </p>
            <p className="mt-0.5">دنبال‌کننده</p>
          </Link>
          <Link href={`/users/${userId}/following`} className="hover:text-foreground">
            <p className="text-sm font-semibold tabular-nums text-foreground">
              {profile.stats.followingCount.toLocaleString("fa-IR")}
            </p>
            <p className="mt-0.5">دنبال‌شونده</p>
          </Link>
          {/* Hidden until business APIs are ready
          <Link
            href={`/users/${userId}/following?tab=businesses`}
            className="hover:text-foreground"
          >
            <p className="text-sm font-semibold tabular-nums text-foreground">
              {(profile.stats.followingBusinessesCount ?? 0).toLocaleString("fa-IR")}
            </p>
            <p className="mt-0.5">کسب و کار</p>
          </Link>
          */}
        </div>
      </div>

      <div className="flex border-b border-border px-4">
        {(
          [
            { id: "products" as const, label: "محصولات" },
            { id: "ads" as const, label: "آگهی‌ها" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "flex-1 border-b-2 py-2.5 text-sm font-medium transition",
              tab === item.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="px-3 py-3">
        {activeFeed.isInitialLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : activeFeed.isEmpty ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {tab === "products" ? "محصولی ثبت نشده" : "آگهی‌ای ثبت نشده"}
          </p>
        ) : tab === "products" ? (
          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {products.items.map((item) => (
              <ProductListCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {ads.items.map((item) => (
              <AdGridCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {activeFeed.canLoadMore ? (
          <div className="mt-4 flex justify-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-lg"
              disabled={activeFeed.isFetchingNextPage}
              onClick={() => void activeFeed.fetchNextPage()}
            >
              {activeFeed.isFetchingNextPage ? "…" : "بیشتر"}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
