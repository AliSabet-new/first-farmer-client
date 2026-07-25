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
  UserRound,
} from "lucide-react";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/free-mode";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessesFeed } from "@/features/businesses/api/use-businesses-feed.api";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import { useMySupplierApplicationsList } from "@/features/businesses/api/use-my-supplier-application.api";
import { buildApplyHref } from "@/features/businesses/components/apply-category-sheet.view";
import { BusinessRequestSheet } from "@/features/businesses/components/business-request-sheet.view";
import type { BusinessProfile } from "@/features/businesses/types";
import {
  categoriesOccupiedByBusiness,
  formatPrice,
} from "@/features/businesses/utils/marketplace-labels.utils";
import {
  profileDisplayName,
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
  const [requestOpen, setRequestOpen] = useState(false);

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
      className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28"
      dir="rtl"
    >
      <header className="sticky top-0 z-10 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-bold">
              تأمین‌کنندگان محصول
            </h1>
            <p className="text-[11px] text-muted-foreground">
              بازار خرید و تأمین — جدا از پهپاد و کمباین
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (profileLoading) return;
              if (!isAuthenticated) {
                window.location.href = `/auth/signin?backlink=${encodeURIComponent("/suppliers")}`;
                return;
              }
              setRequestOpen(true);
            }}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition active:scale-95"
            aria-label="درخواست به همه تأمین‌کنندگان"
            title="درخواست به همه"
          >
            <Megaphone className="size-4" />
          </button>

          {canShowBecomeSupplier ? (
            <button
              type="button"
              onClick={openSupplierApply}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted active:scale-95"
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
              className="h-11 rounded-xl border-border/80 bg-muted/30 pr-9"
              placeholder="جستجوی نام یا توضیحات..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      <main className="space-y-4 px-4 py-4">
        {isInitialLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-36 w-full rounded-2xl" />
            ))}
          </div>
        ) : null}

        {!isInitialLoading && isEmpty ? (
          <div className="rounded-3xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
            <UserRound className="mx-auto size-10 text-muted-foreground/40" />
            <p className="mt-3 text-sm font-medium">
              {debouncedSearch
                ? "نتیجه‌ای پیدا نشد"
                : "هنوز تأمین‌کننده‌ای ثبت نشده"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {debouncedSearch
                ? "عبارت دیگری را امتحان کنید"
                : "اولین تأمین‌کننده محصول باشید — پهپاد و کمباین جداگانه در بخش ماشین‌هاست"}
            </p>
            {!debouncedSearch && canShowBecomeSupplier ? (
              <Button className="mt-5" onClick={openSupplierApply}>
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
              <Loader2 className="size-5 animate-spin text-primary" />
            ) : null}
          </div>
        ) : null}
      </main>

      <BusinessRequestSheet
        open={requestOpen}
        onOpenChange={setRequestOpen}
        visibility="OPEN_BID"
      />
    </div>
  );
};

const SupplierProfileCard = ({ business }: { business: BusinessProfile }) => {
  const owner = business.owner;
  const displayName = owner ? profileDisplayName(owner) : business.name;
  const avatarUrl = resolveStorageUrl(
    owner?.avatar || business.logoPath || business.logoUrl,
  );
  const location = [business.cityName, business.provinceName]
    .filter(Boolean)
    .join("، ");
  const products = business.products ?? [];
  const interestTags = asStringList(business.interestTags);
  const badgeTone = business.promotionBadgeLabel
    ? getPromotionBadgeTone(business.promotionTier)
    : null;

  return (
    <Link
      href={`/businesses/${business.slug}`}
      className={cn(
        "relative block rounded-2xl border border-border bg-card p-3 transition",
        "hover:border-primary/25 active:scale-[0.99]",
      )}
    >
      {business.promotionBadgeLabel &&
      badgeTone &&
      business.promotionTier !== PROMOTION_TIER.DISCOUNT ? (
        <span
          className={cn(
            "absolute left-3 top-3 z-10 rounded-md px-1.5 py-0.5 text-[9px] font-bold",
            promotionBadgeClassName(badgeTone),
          )}
        >
          {business.promotionBadgeLabel}
        </span>
      ) : null}
      <div className="flex items-center gap-3">
        <Avatar className="size-11">
          {avatarUrl ? (
            <AvatarImage src={avatarUrl} alt="" className="object-cover" />
          ) : null}
          <AvatarFallback className="bg-muted text-sm font-semibold text-muted-foreground">
            {profileInitials(owner ?? { firstName: displayName })}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {displayName}
            </p>
            <SupplierTrustBadge trustLevel={business.trustLevel ?? (owner?.isVerified ? 1 : 0)} />
          </div>
          <div className="mt-0.5 flex items-center gap-3 text-[11px] text-muted-foreground">
            {location ? (
              <span className="flex min-w-0 items-center gap-1">
                <MapPin className="size-3 shrink-0" />
                <span className="truncate">{location}</span>
              </span>
            ) : null}
            {(business.productsCount ?? products.length) > 0 ? (
              <span className="flex shrink-0 items-center gap-1">
                <Package className="size-3" />
                {(business.productsCount ?? products.length).toLocaleString(
                  "fa-IR",
                )}{" "}
                محصول
              </span>
            ) : null}
          </div>
        </div>

        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/60" />
      </div>

      {interestTags.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {interestTags.slice(0, 6).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-500/15"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      {products.length > 0 ? (
        <div className="mt-3">
          <Swiper
            modules={[FreeMode]}
            dir="rtl"
            freeMode={{ enabled: true, momentumRatio: 0.65 }}
            spaceBetween={8}
            slidesPerView="auto"
            className="pb-1"
          >
            {products.map((product) => {
              const cover = resolveStorageUrl(product.coverImage);
              return (
                <SwiperSlide key={product.id} className="w-[112px]!">
                  <div className="overflow-hidden rounded-xl border border-border bg-muted/30">
                    <div className="relative h-16 bg-muted">
                      {cover ? (
                        <Image
                          src={cover}
                          alt=""
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="space-y-0.5 p-2">
                      <p className="line-clamp-1 text-[11px] font-medium">
                        {product.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>
      ) : (
        <p className="mt-3 text-[11px] text-muted-foreground">
          هنوز محصولی ثبت نکرده است
        </p>
      )}
    </Link>
  );
};
