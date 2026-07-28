"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Megaphone,
  Package,
  Plus,
  Search,
  Star,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessesFeed } from "@/features/businesses/api/use-businesses-feed.api";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import { useMySupplierApplicationsList } from "@/features/businesses/api/use-my-supplier-application.api";
import { buildApplyHref } from "@/features/businesses/components/apply-category-sheet.view";
import type { BusinessProfile } from "@/features/businesses/types";
import { resolveBusinessDisplayName } from "@/features/businesses/utils/business-display-name";
import {
  categoriesOccupiedByBusiness,
  formatPrice,
} from "@/features/businesses/utils/marketplace-labels.utils";
import {
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { SupplierTrustBadge } from "@/features/trust/components/supplier-trust-badge.view";
import { cn } from "@/lib/utils";
import { asStringList } from "@/lib/as-string-list";
import {
  getPromotionBadgeTone,
  promotionBadgeClassName,
  PROMOTION_TIER,
} from "@/lib/listing-promotion";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useComingSoonRouteGuard } from "@/features/services/hooks/use-coming-soon-service-disabled";

const SUPPLIER_APPLY_HREF = buildApplyHref("SUPPLIER");

export const SuppliersFeedView = () => {
  const blocked = useComingSoonRouteGuard("/suppliers");
  const router = useRouter();
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const {
    items,
    isInitialLoading,
    isEmpty,
    canLoadMore,
    isFetchingNextPage,
    fetchNextPage,
  } = useBusinessesFeed({ search: debouncedSearch.trim() || undefined });
  const { data: myBusinesses = [], isLoading: myBizLoading } =
    useMyBusinesses(isAuthenticated);
  const { data: myApplications = [], isLoading: myAppLoading } =
    useMySupplierApplicationsList(isAuthenticated);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const alreadyProductSupplier = useMemo(() => {
    for (const app of myApplications) {
      const category = app.applicationCategory ?? "SUPPLIER";
      if (category !== "SUPPLIER") continue;
      if (app.status === "PENDING" || app.status === "APPROVED") return true;
    }
    for (const business of myBusinesses) {
      if (business.status !== "ACTIVE") continue;
      if (categoriesOccupiedByBusiness(business).includes("SUPPLIER"))
        return true;
    }
    return false;
  }, [myApplications, myBusinesses]);

  const canShowBecomeSupplier =
    !isAuthenticated ||
    (!myBizLoading && !myAppLoading && !alreadyProductSupplier);

  const openSupplierApply = () => {
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(SUPPLIER_APPLY_HREF)}`;
      return;
    }
    router.push(SUPPLIER_APPLY_HREF);
  };

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !canLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) fetchNextPage();
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  if (blocked) return null;

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#f5f6f5] pb-28 text-foreground"
      dir="rtl"
    >
      <header className="sticky top-0 z-10 border-b border-black/5 bg-[#f5f6f5]/95 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-foreground transition hover:bg-black/[0.07]"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-bold tracking-tight">
              تأمین‌کنندگان محصول
            </h1>
            <p className="text-[11px] text-muted-foreground">
              بازار خرید و تأمین
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (profileLoading) return;
              if (!isAuthenticated) {
                window.location.href = `/auth/signin?backlink=${encodeURIComponent("/suppliers/request")}`;
                return;
              }
              router.push("/suppliers/request");
            }}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white transition hover:bg-emerald-800 active:scale-95"
            aria-label="ثبت درخواست تأمین"
            title="ثبت درخواست تأمین"
          >
            <Megaphone className="size-4" />
          </button>

          {canShowBecomeSupplier ? (
            <button
              type="button"
              onClick={openSupplierApply}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-foreground shadow-sm ring-1 ring-black/[0.04] transition hover:bg-white active:scale-95"
              aria-label="ثبت‌نام تأمین‌کننده محصول"
              title="ثبت‌نام تأمین‌کننده محصول"
            >
              <Plus className="size-5" />
            </button>
          ) : null}
        </div>
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-11 rounded-2xl border-0 bg-white pr-9 shadow-sm ring-1 ring-black/[0.04]"
              placeholder="جستجوی نام یا تخصص..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      <main className="space-y-2.5 px-3 py-3">
        {isInitialLoading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full rounded-xl" />
            ))}
          </div>
        ) : null}

        {!isInitialLoading && isEmpty ? (
          <div className="rounded-2xl bg-white/80 px-6 py-14 text-center ring-1 ring-black/[0.04]">
            <UserRound className="mx-auto size-10 text-muted-foreground/40" />
            <p className="mt-3 text-sm font-medium">
              {debouncedSearch
                ? "نتیجه‌ای پیدا نشد"
                : "هنوز تأمین‌کننده‌ای ثبت نشده"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {debouncedSearch
                ? "عبارت دیگری را امتحان کنید"
                : "اولین تأمین‌کننده محصول باشید"}
            </p>
            {!debouncedSearch && canShowBecomeSupplier ? (
              <Button
                className="mt-5 rounded-2xl bg-emerald-700 hover:bg-emerald-800"
                onClick={openSupplierApply}
              >
                ثبت‌نام تأمین‌کننده محصول
              </Button>
            ) : null}
          </div>
        ) : null}

        {items.map((business) => (
          <SupplierProfileCard key={business.id} business={business} />
        ))}

        {canLoadMore ? (
          <div ref={loadMoreRef} className="flex justify-center py-4">
            {isFetchingNextPage ? (
              <Loader2 className="size-5 animate-spin text-emerald-700" />
            ) : null}
          </div>
        ) : null}
      </main>
    </div>
  );
};

const formatSupplierScore = (score: number) =>
  score.toLocaleString("fa-IR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

const SupplierProfileCard = ({ business }: { business: BusinessProfile }) => {
  const owner = business.owner;
  const businessName = resolveBusinessDisplayName(business);
  const avatarUrl = resolveStorageUrl(
    business.media?.logoUrl ||
      business.logoPath ||
      business.logoUrl ||
      owner?.avatar ||
      business.media?.ownerAvatarUrl,
  );
  const location = [business.cityName, business.provinceName]
    .filter(Boolean)
    .join("، ");
  const products = business.products ?? [];
  const productsCount = business.productsCount ?? products.length;
  const interestTags = asStringList(business.interestTags).slice(0, 3);
  const years = business.yearsOfExperience;
  const badgeTone = business.promotionBadgeLabel
    ? getPromotionBadgeTone(business.promotionTier)
    : null;
  const trustLevel = business.trustLevel ?? (owner?.isVerified ? 1 : 0);
  const reviewsCount = business.stats?.reviewsCount ?? business.stats?.reviewCount ?? 0;
  const averageScore =
    business.stats?.averageScore != null && Number.isFinite(Number(business.stats.averageScore))
      ? Number(business.stats.averageScore)
      : null;
  const showRating = averageScore != null && averageScore > 0 && reviewsCount > 0;
  const galleryFallback = (
    business.media?.galleryUrls ??
    business.media?.gallery?.map((item) => item.url) ??
    business.galleryPaths ??
    []
  )
    .map((url) => resolveStorageUrl(url))
    .filter((url): url is string => Boolean(url))
    .slice(0, 4);

  return (
    <Link
      href={`/businesses/${business.slug}`}
      className={cn(
        "group relative block overflow-hidden rounded-xl border border-[#e8ebe8] bg-white transition",
        "hover:border-emerald-700/25 hover:shadow-[0_6px_20px_rgba(15,40,20,0.08)] active:scale-[0.995]",
      )}
    >
      {business.promotionBadgeLabel &&
      badgeTone &&
      business.promotionTier !== PROMOTION_TIER.DISCOUNT ? (
        <span
          className={cn(
            "absolute left-0 top-0 z-10 rounded-br-md px-2 py-0.5 text-[9px] font-bold",
            promotionBadgeClassName(badgeTone),
          )}
        >
          {business.promotionBadgeLabel}
        </span>
      ) : null}

      {/* Company header — Alibaba-style dense identity row */}
      <div className="flex items-start gap-3 px-3 pt-3">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#f3f5f3] ring-1 ring-[#e8ebe8]">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-sm font-bold text-emerald-800">
              {profileInitials({ firstName: businessName })}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex items-start gap-1">
            <h2 className="min-w-0 flex-1 truncate text-[14px] font-bold leading-5 text-[#1a1a1a]">
              {businessName}
            </h2>
            <SupplierTrustBadge trustLevel={trustLevel} />
            <ChevronLeft className="mt-0.5 size-4 shrink-0 text-[#b0b5b0] transition group-hover:text-emerald-700" />
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] leading-4 text-[#6b726b]">
            {showRating ? (
              <span
                className="inline-flex items-center gap-0.5"
                aria-label={`امتیاز ${averageScore} از ۵`}
              >
                <Star className="size-3 fill-amber-400 text-amber-400" />
                <span className="tabular-nums text-[#1a1a1a]">
                  {formatSupplierScore(averageScore)}
                </span>
              </span>
            ) : null}
            {location ? (
              <span className="inline-flex items-center gap-0.5">
                <MapPin className="size-3 opacity-70" />
                {location}
              </span>
            ) : null}
            {years != null && years > 0 ? (
              <span className="tabular-nums">
                {years.toLocaleString("fa-IR")} سال تجربه
              </span>
            ) : null}
            {productsCount > 0 ? (
              <span className="tabular-nums">
                {productsCount.toLocaleString("fa-IR")} محصول
              </span>
            ) : null}
          </div>

          {interestTags.length > 0 ? (
            <p className="mt-1 truncate text-[11px] text-[#8a918a]">
              <span className="text-[#6b726b]">تخصص: </span>
              {interestTags.join("، ")}
            </p>
          ) : null}
        </div>
      </div>

      {/* Product showcase — dominant visual like Alibaba supplier cards */}
      {products.length > 0 ? (
        <div className="mt-3 px-3 pb-3">
          <div className="grid grid-cols-4 gap-1.5">
            {products.slice(0, 4).map((product, index) => {
              const cover = resolveStorageUrl(product.coverImage);
              const isNegotiable =
                Boolean(product.isNegotiable) || Number(product.price) <= 0;
              const extraCount = productsCount - 4;
              const showMoreOverlay = index === 3 && extraCount > 0;

              return (
                <div key={product.id} className="min-w-0">
                  <div className="relative aspect-square overflow-hidden rounded-md bg-[#f3f5f3]">
                    {cover ? (
                      <Image
                        src={cover}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover transition duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-[#c5cbc5]">
                        <Package className="size-5" />
                      </div>
                    )}
                    {showMoreOverlay ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                        <span className="text-[12px] font-bold text-white tabular-nums">
                          +{extraCount.toLocaleString("fa-IR")}
                        </span>
                      </div>
                    ) : null}
                  </div>
                  <p
                    className={cn(
                      "mt-1 truncate text-center text-[10px] font-bold",
                      isNegotiable ? "text-[#6b726b]" : "text-emerald-800",
                    )}
                  >
                    {isNegotiable ? "توافقی" : formatPrice(product.price)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : galleryFallback.length > 0 ? (
        <div className="mt-3 px-3 pb-3">
          <div className="grid grid-cols-4 gap-1.5">
            {galleryFallback.map((url) => (
              <div
                key={url}
                className="relative aspect-square overflow-hidden rounded-md bg-[#f3f5f3]"
              >
                <Image
                  src={url}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-3 mb-3 mt-3 flex items-center justify-center rounded-md bg-[#f6f8f6] py-6">
          <p className="text-[11px] text-[#8a918a]">هنوز محصولی ثبت نشده</p>
        </div>
      )}
    </Link>
  );
};
