"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Megaphone,
  Package,
  Plus,
  Search,
  Tractor,
  UserRound,
} from "lucide-react";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/free-mode";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DroneIcon } from "@/components/drone-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessesFeed } from "@/features/businesses/api/use-businesses-feed.api";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import { useMySupplierApplicationsList } from "@/features/businesses/api/use-my-supplier-application.api";
import {
  ApplyCategorySheet,
  buildApplyHref,
  type ApplyCategoryOption,
} from "@/features/businesses/components/apply-category-sheet.view";
import { BusinessRequestSheet } from "@/features/businesses/components/business-request-sheet.view";
import type { BusinessProfile, SupplierApplicationCategory } from "@/features/businesses/types";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";
import { getPromotionBadgeTone, promotionBadgeClassName, PROMOTION_TIER } from "@/lib/listing-promotion";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";

const ALL_APPLY_OPTIONS: ApplyCategoryOption[] = [
  {
    category: "SUPPLIER",
    subtitle: "فروش و تأمین محصولات کشاورزی",
    href: buildApplyHref("SUPPLIER"),
  },
  {
    category: "DRONE",
    subtitle: "سم‌پاشی، بذرپاشی و مانیتورینگ",
    href: buildApplyHref("DRONE"),
  },
  {
    category: "COMBINE",
    subtitle: "برداشت و اجاره با اپراتور",
    href: buildApplyHref("COMBINE"),
  },
];

export const SuppliersFeedView = () => {
  const router = useRouter();
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const { items, isInitialLoading, isEmpty, canLoadMore, isFetchingNextPage, fetchNextPage } =
    useBusinessesFeed({ search: debouncedSearch.trim() || undefined });
  const { data: myBusinesses = [], isLoading: myBizLoading } = useMyBusinesses(isAuthenticated);
  const { data: myApplications = [], isLoading: myAppLoading } =
    useMySupplierApplicationsList(isAuthenticated);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [applySheetOpen, setApplySheetOpen] = useState(false);

  const blockedCategories = useMemo(() => {
    const blocked = new Set<SupplierApplicationCategory>();
    for (const app of myApplications) {
      const category = app.applicationCategory ?? "SUPPLIER";
      if (app.status === "PENDING" || app.status === "APPROVED") blocked.add(category);
    }
    for (const business of myBusinesses) {
      if (business.status !== "ACTIVE") continue;
      const caps = business.equipmentCapabilities ?? [];
      if (caps.includes("DRONE") && !caps.includes("COMBINE")) blocked.add("DRONE");
      else if (caps.includes("COMBINE") && !caps.includes("DRONE")) blocked.add("COMBINE");
      else blocked.add("SUPPLIER");
    }
    return blocked;
  }, [myApplications, myBusinesses]);

  const applyOptions = useMemo(
    () => ALL_APPLY_OPTIONS.filter((option) => !blockedCategories.has(option.category)),
    [blockedCategories],
  );

  const canShowBecomeSupplier =
    !isAuthenticated || (!myBizLoading && !myAppLoading && applyOptions.length > 0);

  const openApplySheet = () => {
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.href = `/auth/signin?backlink=${encodeURIComponent("/suppliers")}`;
      return;
    }
    setApplySheetOpen(true);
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

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28" dir="rtl">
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
            <h1 className="truncate text-[15px] font-bold">تأمین‌کنندگان</h1>
            <p className="text-[11px] text-muted-foreground">جستجو و درخواست خرید</p>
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
              onClick={openApplySheet}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted active:scale-95"
              aria-label="درخواست ارائه خدمت"
              title="درخواست ارائه خدمت"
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
        {!debouncedSearch ? (
          <Link
            href="/equipment/drone"
            className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-3 transition hover:border-primary/30 active:scale-[0.99]"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <DroneIcon className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold">پهپاد و کمباین</span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground">
                نزدیک‌ترین سرویس سم‌پاشی و برداشت را پیدا کنید
              </span>
            </span>
            <ChevronLeft className="size-4 shrink-0 text-primary/60" />
          </Link>
        ) : null}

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
              {debouncedSearch ? "نتیجه‌ای پیدا نشد" : "هنوز تأمین‌کننده‌ای ثبت نشده"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {debouncedSearch
                ? "عبارت دیگری را امتحان کنید"
                : "اولین نفر باشید و با هویت خود عضو شوید"}
            </p>
            {!debouncedSearch && canShowBecomeSupplier ? (
              <Button className="mt-5" onClick={openApplySheet}>
                شروع درخواست
              </Button>
            ) : null}
          </div>
        ) : null}

        {items.map((business) => (
          <SupplierProfileCard key={business.id} business={business} />
        ))}

        {canLoadMore ? (
          <div ref={loadMoreRef} className="flex justify-center py-4">
            {isFetchingNextPage ? <Loader2 className="size-5 animate-spin text-primary" /> : null}
          </div>
        ) : null}
      </main>

      <BusinessRequestSheet
        open={requestOpen}
        onOpenChange={setRequestOpen}
        visibility="OPEN_BID"
      />
      <ApplyCategorySheet
        open={applySheetOpen}
        onOpenChange={setApplySheetOpen}
        options={applyOptions}
      />
    </div>
  );
};

const SupplierProfileCard = ({ business }: { business: BusinessProfile }) => {
  const owner = business.owner;
  const displayName = owner ? profileDisplayName(owner) : business.name;
  const avatarUrl = resolveStorageUrl(owner?.avatar || business.logoPath || business.logoUrl);
  const location = [business.cityName, business.provinceName].filter(Boolean).join("، ");
  const products = business.products ?? [];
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
      {business.promotionBadgeLabel && badgeTone && business.promotionTier !== PROMOTION_TIER.DISCOUNT ? (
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
          {avatarUrl ? <AvatarImage src={avatarUrl} alt="" className="object-cover" /> : null}
          <AvatarFallback className="bg-muted text-sm font-semibold text-muted-foreground">
            {profileInitials(owner ?? { firstName: displayName })}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
            {owner?.isVerified ? (
              <BadgeCheck className="size-4 shrink-0 text-secondary" aria-label="تأیید شده" />
            ) : null}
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
                {(business.productsCount ?? products.length).toLocaleString("fa-IR")} محصول
              </span>
            ) : null}
          </div>
        </div>

        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/60" />
      </div>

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
                        <Image src={cover} alt="" fill unoptimized className="object-cover" />
                      ) : null}
                    </div>
                    <div className="space-y-0.5 p-2">
                      <p className="line-clamp-1 text-[11px] font-medium">{product.title}</p>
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
        <p className="mt-3 text-[11px] text-muted-foreground">هنوز محصولی ثبت نکرده است</p>
      )}
    </Link>
  );
};
