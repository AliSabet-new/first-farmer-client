"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, ChevronRight, Share2, UserCheck, UserPlus } from "lucide-react";
import { ListingImage } from "@/components/app-image";
import { toast } from "sonner";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/free-mode";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useClassifiedFeed } from "@/features/ads/api/use-classified-feed.api";
import { useFollowUser } from "@/features/follows/api/use-follow-user.api";
import { usePublicUserProfile } from "@/features/follows/api/use-follow-list.api";
import { useProductFeed } from "@/features/products/api/use-product-feed.api";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useDurableDetailLoading } from "@/providers/durable-query-cache-provider";

type PublicUserProfilePageViewProps = {
  userId: number;
};

const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const ProfileRailCard = ({
  href,
  title,
  imageUrl,
  price,
}: {
  href: string;
  title: string;
  imageUrl: string;
  price: string;
}) => (
  <Link href={href} className="block h-full no-underline">
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="relative aspect-[5/4] w-full bg-muted">
        {imageUrl ? (
          <ListingImage
            kind={href.includes("/ads/") ? "ad" : "product"}
            src={imageUrl}
            alt=""
            fill
            sizes="40vw"
            className="object-cover"
          />
        ) : null}
      </div>
      <div className="flex min-h-16 flex-col justify-center border-t border-border/70 px-2.5 py-2">
        <h3 className="line-clamp-2 text-[13px] font-medium leading-5 text-foreground">{title}</h3>
        <p className="mt-1 truncate text-[12px] font-semibold text-emerald-700">{price}</p>
      </div>
    </article>
  </Link>
);

const ProfileRail = ({
  loading,
  emptyLabel,
  children,
}: {
  loading: boolean;
  emptyLabel?: string;
  children: ReactNode;
}) => {
  if (loading) {
    return (
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-40 w-[40%] shrink-0 rounded-xl" />
        ))}
      </div>
    );
  }
  if (emptyLabel) {
    return (
      <p className="rounded-2xl bg-muted/40 py-8 text-center text-xs text-muted-foreground">
        {emptyLabel}
      </p>
    );
  }
  return (
    <Swiper
      modules={[FreeMode]}
      dir="rtl"
      freeMode={{ enabled: true, momentumRatio: 0.6 }}
      spaceBetween={8}
      slidesPerView={2.45}
    >
      {children}
    </Swiper>
  );
};

export const PublicUserProfilePageView = ({ userId }: PublicUserProfilePageViewProps) => {
  const router = useRouter();
  const goBack = useNavigateBack("/profile");
  const backlink = `/users/${userId}`;

  const { data: profile, isLoading } = usePublicUserProfile(userId);
  const showLoading = useDurableDetailLoading(Boolean(profile), isLoading);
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

  if (showLoading) {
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

  if (!profile) {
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

  const shareProfile = async () => {
    const url = `${window.location.origin}/users/${userId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: displayName, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("لینک پروفایل کپی شد");
    } catch {
      // The share sheet was closed.
    }
  };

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
        <h1 className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">پروفایل</h1>
        <button
          type="button"
          onClick={() => void shareProfile()}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground"
          aria-label="اشتراک‌گذاری پروفایل"
        >
          <Share2 className="size-4" />
        </button>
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
          <button type="button" onClick={() => scrollToSection("profile-products")} className="hover:text-foreground">
            <p className="text-sm font-semibold tabular-nums text-foreground">
              {profile.stats.productsCount.toLocaleString("fa-IR")}
            </p>
            <p className="mt-0.5">محصولات</p>
          </button>
          <button type="button" onClick={() => scrollToSection("profile-ads")} className="hover:text-foreground">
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

      <section id="profile-products" className="scroll-mt-4 px-4 pt-2">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-foreground">محصولات</h2>
          <span className="text-[11px] text-muted-foreground">
            {profile.stats.productsCount.toLocaleString("fa-IR")}
          </span>
        </div>
        <ProfileRail
          loading={products.isInitialLoading}
          emptyLabel={products.isEmpty ? "محصولی ثبت نشده" : undefined}
        >
          {products.items.map((item) => (
            <SwiperSlide key={item.id} className="h-auto!">
              <ProfileRailCard
                href={`/products/${item.id}`}
                title={item.title}
                imageUrl={item.coverImageUrl}
                price={
                  item.isNegotiable
                    ? "توافقی"
                    : item.discountedPriceLabel || item.priceLabel
                      ? `${item.discountedPriceLabel || item.priceLabel} تومان`
                      : "—"
                }
              />
            </SwiperSlide>
          ))}
          {products.hasNextPage ? (
            <SwiperSlide className="h-auto!">
              <button
                type="button"
                disabled={products.isFetchingNextPage}
                onClick={() => void products.fetchNextPage()}
                className="flex h-full min-h-40 w-full items-center justify-center rounded-xl bg-muted/50 text-[11px] font-medium text-muted-foreground"
              >
                {products.isFetchingNextPage ? "…" : "بیشتر"}
              </button>
            </SwiperSlide>
          ) : null}
        </ProfileRail>
      </section>

      <section id="profile-ads" className="scroll-mt-4 px-4 pt-7">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-foreground">آگهی‌ها</h2>
          <span className="text-[11px] text-muted-foreground">
            {profile.stats.adsCount.toLocaleString("fa-IR")}
          </span>
        </div>
        <ProfileRail loading={ads.isInitialLoading} emptyLabel={ads.isEmpty ? "آگهی‌ای ثبت نشده" : undefined}>
          {ads.items.map((item) => (
            <SwiperSlide key={item.id} className="h-auto!">
              <ProfileRailCard
                href={`/ads/${item.id}`}
                title={item.title}
                imageUrl={item.coverImageUrl}
                price={
                  item.isShopInquiry
                    ? "استعلام"
                    : item.isNegotiable
                      ? "توافقی"
                      : item.discountedPriceLabel || item.priceLabel
                        ? `${item.discountedPriceLabel || item.priceLabel} تومان`
                        : "—"
                }
              />
            </SwiperSlide>
          ))}
          {ads.hasNextPage ? (
            <SwiperSlide className="h-auto!">
              <button
                type="button"
                disabled={ads.isFetchingNextPage}
                onClick={() => void ads.fetchNextPage()}
                className="flex h-full min-h-40 w-full items-center justify-center rounded-xl bg-muted/50 text-[11px] font-medium text-muted-foreground"
              >
                {ads.isFetchingNextPage ? "…" : "بیشتر"}
              </button>
            </SwiperSlide>
          ) : null}
        </ProfileRail>
      </section>
    </div>
  );
};
