"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Building2,
  ChevronLeft,
  Loader2,
  MapPin,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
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
import type {
  BusinessProfile,
  SupplierRole,
} from "@/features/businesses/types";
import { resolveBusinessDisplayName } from "@/features/businesses/utils/business-display-name";
import {
  categoriesOccupiedByBusiness,
  SUPPLIER_ROLE_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import {
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";
import { asStringList } from "@/lib/as-string-list";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useComingSoonRouteGuard } from "@/features/services/hooks/use-coming-soon-service-disabled";

const SUPPLIER_APPLY_HREF = buildApplyHref("SUPPLIER");
const PRODUCT_PREVIEW_COUNT = 3;

const ROLE_FILTERS: Array<{ id: "ALL" | SupplierRole; label: string }> = [
  { id: "ALL", label: "همه" },
  { id: "SORTING", label: "سورتینگ دار" },
  { id: "FARMER", label: "تولیدکننده" },
  { id: "WHOLESALE", label: "عمده‌فروش" },
  { id: "EXPORTER", label: "صادرکننده" },
  { id: "TRADER", label: "تاجر" },
  { id: "COLD_STORAGE", label: "سردخانه" },
  { id: "PROCESSING_PLANT", label: "فرآوری" },
  { id: "MARKET_STALL", label: "میدان" },
];

const fa = (n: number) => n.toLocaleString("fa-IR");

const formatScore = (score: number) =>
  score.toLocaleString("fa-IR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

const resolveRoleLine = (roles: unknown) => {
  const labels = asStringList(roles)
    .map((role) => SUPPLIER_ROLE_LABELS[role as SupplierRole] ?? role)
    .filter(Boolean)
    .slice(0, 2);
  if (labels.length === 0) return null;
  return labels.join(" و ");
};

export const SuppliersFeedView = () => {
  const blocked = useComingSoonRouteGuard("/suppliers");
  const router = useRouter();
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | SupplierRole>("ALL");
  const filtersRef = useRef<HTMLDivElement>(null);
  const debouncedSearch = useDebounce(search, 350);
  const {
    items,
    isInitialLoading,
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

  const filteredItems = useMemo(() => {
    if (roleFilter === "ALL") return items;
    return items.filter((business) =>
      asStringList(business.supplierRoles).includes(roleFilter),
    );
  }, [items, roleFilter]);

  const availableRoleFilters = useMemo(() => {
    const present = new Set<string>();
    for (const business of items) {
      for (const role of asStringList(business.supplierRoles)) {
        present.add(role);
      }
    }
    return ROLE_FILTERS.filter(
      (filter) => filter.id === "ALL" || present.has(filter.id),
    );
  }, [items]);

  const openSupplierApply = () => {
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.assign(
        `/auth/signin?backlink=${encodeURIComponent(SUPPLIER_APPLY_HREF)}`,
      );
      return;
    }
    router.push(SUPPLIER_APPLY_HREF);
  };

  const openSupplyRequest = () => {
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.assign(
        `/auth/signin?backlink=${encodeURIComponent("/suppliers/request")}`,
      );
      return;
    }
    router.push("/suppliers/request");
  };

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !canLoadMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) fetchNextPage();
      },
      { rootMargin: "240px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  if (blocked) return null;

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#faf9f6] pb-28 text-[#1a1c1a]"
      dir="rtl"
    >
      {/* Top app bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e5eae6]/80 bg-[#faf9f6]/92 px-1.5 py-1.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-10 items-center justify-center rounded-full transition hover:bg-[#e8e8e5]/80 active:scale-95"
          aria-label="بازگشت"
        >
          <ChevronLeft className="size-5 rotate-180 text-[#1a1c1a]" />
        </button>

        <h1 className="text-[17px] font-bold tracking-tight text-[#1a1c1a]">
          تأمین‌کنندگان
        </h1>

        <button
          type="button"
          onClick={() =>
            filtersRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "nearest",
            })
          }
          className="flex size-10 items-center justify-center rounded-full transition hover:bg-[#e8e8e5]/80 active:scale-95"
          aria-label="فیلترها"
        >
          <SlidersHorizontal className="size-5 text-[#1a1c1a]" />
        </button>
      </header>

      {/* Search */}
      <div className="px-4 pt-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#6e7a6f]" />
          <Input
            className="h-11 rounded-xl border border-[#bdcabc]/70 bg-[#f4f4f0] pr-10 text-[13px] text-[#1a1c1a] shadow-none transition placeholder:text-[#6e7a6f]/80 focus-visible:border-[#006a37] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#006a37]/15"
            placeholder="جستجوی نام تأمین‌کننده یا محصول..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Underline filter tabs */}
      <div
        ref={filtersRef}
        className="mt-2 flex items-center gap-0.5 overflow-x-auto border-b border-[#e5eae6] px-2 scrollbar-none"
      >
        {availableRoleFilters.map((filter) => {
          const active = roleFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setRoleFilter(filter.id)}
              className={cn(
                "-mb-px shrink-0 px-3.5 py-2.5 text-[12px] transition",
                active
                  ? "border-b-2 border-[#1a1c1a] font-bold text-[#1a1c1a]"
                  : "border-b-2 border-transparent font-medium text-[#3e4a3f] hover:text-[#1a1c1a]",
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <main className="pt-1">
        {isInitialLoading ? (
          <div className="space-y-3 px-4 py-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-52 w-full rounded-xl" />
            ))}
          </div>
        ) : null}

        {!isInitialLoading && filteredItems.length === 0 ? (
          <div className="mx-4 mt-8 rounded-2xl bg-white px-6 py-14 text-center shadow-[0_4px_12px_rgba(11,143,77,0.06)] ring-1 ring-[#e5eae6]">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#f4f4f0]">
              <UserRound className="size-7 text-[#bdcabc]" />
            </div>
            <p className="mt-4 text-sm font-bold">
              {debouncedSearch || roleFilter !== "ALL"
                ? "نتیجه‌ای پیدا نشد"
                : "هنوز تأمین‌کننده‌ای ثبت نشده"}
            </p>
            <p className="mt-1.5 text-xs leading-5 text-[#6e7a6f]">
              {debouncedSearch || roleFilter !== "ALL"
                ? "فیلتر یا عبارت دیگری را امتحان کنید"
                : "اولین تأمین‌کننده را ثبت کنید"}
            </p>
            {!debouncedSearch &&
            roleFilter === "ALL" &&
            canShowBecomeSupplier ? (
              <Button
                className="mt-5 rounded-xl bg-[#006a37] hover:bg-[#005229]"
                onClick={openSupplierApply}
              >
                ثبت‌نام تأمین‌کننده
              </Button>
            ) : null}
          </div>
        ) : null}

        <div className="divide-y divide-[#e5eae6]">
          {filteredItems.map((business, index) => (
            <div key={business.id}>
              <SupplierCard business={business} />
              {index === 0 && filteredItems.length > 1 ? (
                <SupplyRequestBanner onRequest={openSupplyRequest} />
              ) : null}
            </div>
          ))}
        </div>

        {canLoadMore ? (
          <div ref={loadMoreRef} className="flex justify-center py-5">
            {isFetchingNextPage ? (
              <Loader2 className="size-5 animate-spin text-[#006a37]" />
            ) : null}
          </div>
        ) : null}
      </main>
    </div>
  );
};

const SupplyRequestBanner = ({ onRequest }: { onRequest: () => void }) => (
  <section className="mx-4 my-5 rounded-2xl border border-[#006a37]/12 bg-[#008647]/10 px-5 py-5 text-center">
    <h2 className="text-[15px] font-bold leading-6 text-[#1a1c1a]">
      خریدار عمده هستید؟ درخواست تأمین ثبت کنید
    </h2>
    <p className="mx-auto mt-1.5 max-w-70 text-[12px] leading-5 text-[#3e4a3f]">
      درخواست خود را ثبت کنید تا تأمین‌کنندگان مناسب پیشنهاد ارسال کنند.
    </p>
    <button
      type="button"
      onClick={onRequest}
      className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl bg-[#006a37] px-4 py-2.5 text-[12px] font-bold text-white shadow-[0_4px_12px_rgba(11,143,77,0.22)] transition hover:bg-[#005229] active:scale-95"
    >
      <Plus className="size-4" />
      ثبت درخواست تأمین
    </button>
  </section>
);

const SupplierCard = ({ business }: { business: BusinessProfile }) => {
  const owner = business.owner;
  const name = resolveBusinessDisplayName(business);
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
  const roleLine = resolveRoleLine(business.supplierRoles);
  const trustLevel = business.trustLevel ?? (owner?.isVerified ? 1 : 0);
  const reviewsCount =
    business.stats?.reviewsCount ?? business.stats?.reviewCount ?? 0;
  const averageScore =
    business.stats?.averageScore != null &&
    Number.isFinite(Number(business.stats.averageScore))
      ? Number(business.stats.averageScore)
      : null;
  const showRating =
    averageScore != null && averageScore > 0 && reviewsCount > 0;

  const preview = products.slice(0, PRODUCT_PREVIEW_COUNT);
  const remaining = Math.max(0, productsCount - preview.length);
  const isPremium = trustLevel >= 3;
  const isVerified = trustLevel >= 2;

  return (
    <Link
      href={`/businesses/${business.slug}`}
      className="group block bg-white px-4 py-[18px] transition hover:bg-[#fcfcfa] active:bg-[#f4f4f0]"
    >
      {/* Identity */}
      <div className="mb-3.5 flex items-start gap-3">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#f4f4f0] shadow-[0_2px_8px_rgba(26,28,26,0.06)] ring-1 ring-[#e5eae6]">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-[#006a37]/8 text-[#006a37]">
              <span className="text-[15px] font-black">
                {profileInitials({ firstName: name })}
              </span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-[15px] font-bold leading-6 text-[#1a1c1a]">
              {name}
            </h3>

            {isPremium ? (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-amber-400/35 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                تأمین‌کننده برتر
                <BadgeCheck className="size-3 fill-amber-500 text-amber-500" />
              </span>
            ) : isVerified ? (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-linear-to-l from-[#0B8F4D] to-[#006a37] px-2 py-0.5 text-[10px] font-bold text-white shadow-[0_1px_3px_rgba(11,143,77,0.25)]">
                تأیید شده
                <BadgeCheck className="size-3" />
              </span>
            ) : null}
          </div>

          {roleLine ? (
            <p className="mt-1.5 flex items-center gap-1 text-[11px] leading-4 text-[#6e7a6f]">
              <Building2 className="size-3.5 shrink-0 opacity-70" />
              <span className="truncate">{roleLine}</span>
            </p>
          ) : null}

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-4 text-[#6e7a6f]">
            {location ? (
              <span className="inline-flex min-w-0 items-center gap-0.5">
                <MapPin className="size-3.5 shrink-0 opacity-70" />
                <span className="truncate">{location}</span>
              </span>
            ) : null}
            {location && showRating ? (
              <span className="text-[#bdcabc]">·</span>
            ) : null}
            {showRating ? (
              <span className="inline-flex items-center gap-0.5">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                <span className="font-bold tabular-nums text-[#1a1c1a]">
                  {formatScore(averageScore)}
                </span>
                <span className="tabular-nums text-[#6e7a6f]">
                  ({fa(reviewsCount)} نظر)
                </span>
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Products — title above image */}
      {preview.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {preview.map((product, index) => {
            const cover = resolveStorageUrl(product.coverImage);
            const isLast = index === preview.length - 1;
            const showPlus = isLast && remaining > 0;

            return (
              <div key={product.id} className="min-w-0">
                <p className="mb-1.5 line-clamp-1 min-h-4 text-center text-[10px] font-semibold leading-4 text-[#1a1c1a]">
                  {product.title || "محصول"}
                </p>
                <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-[#f4f4f0] shadow-[0_1px_4px_rgba(26,28,26,0.04)] ring-1 ring-[#e5eae6]/90">
                  {cover ? (
                    <Image
                      src={cover}
                      alt=""
                      fill
                      unoptimized
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-[#bdcabc]">
                      <Package className="size-5" />
                    </div>
                  )}
                  {showPlus ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#1a1c1a]/50">
                      <span className="text-[17px] font-black tabular-nums tracking-tight text-white">
                        +{fa(remaining)}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-[#f4f4f0] py-7 ring-1 ring-[#e5eae6]/70">
          <Package className="size-4 text-[#bdcabc]" />
          <span className="text-[11px] font-medium text-[#6e7a6f]">
            بدون محصول
          </span>
        </div>
      )}
    </Link>
  );
};
