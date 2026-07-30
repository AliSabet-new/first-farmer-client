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
  Megaphone,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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

type SupplierSort =
  | "default"
  | "newest"
  | "rating"
  | "products"
  | "experience";

const SORT_OPTIONS: Array<{ id: SupplierSort; label: string }> = [
  { id: "default", label: "پیش‌فرض" },
  { id: "newest", label: "جدیدترین" },
  { id: "rating", label: "بالاترین امتیاز" },
  { id: "products", label: "بیشترین محصول" },
  { id: "experience", label: "بیشترین سابقه" },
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

const getBusinessScore = (business: BusinessProfile) => {
  const score = business.stats?.averageScore;
  return score != null && Number.isFinite(Number(score)) ? Number(score) : 0;
};

const getBusinessProductsCount = (business: BusinessProfile) =>
  business.productsCount ?? business.products?.length ?? 0;

export const SuppliersFeedView = () => {
  const blocked = useComingSoonRouteGuard("/suppliers");
  const router = useRouter();
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | SupplierRole>("ALL");
  const [sortBy, setSortBy] = useState<SupplierSort>("default");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [hasProductsOnly, setHasProductsOnly] = useState(false);
  const [draftRoleFilter, setDraftRoleFilter] = useState<"ALL" | SupplierRole>("ALL");
  const [draftSortBy, setDraftSortBy] = useState<SupplierSort>("default");
  const [draftVerifiedOnly, setDraftVerifiedOnly] = useState(false);
  const [draftHasProductsOnly, setDraftHasProductsOnly] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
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
    let next = items;

    if (roleFilter !== "ALL") {
      next = next.filter((business) =>
        asStringList(business.supplierRoles).includes(roleFilter),
      );
    }

    if (verifiedOnly) {
      next = next.filter((business) => (business.trustLevel ?? 0) >= 2);
    }

    if (hasProductsOnly) {
      next = next.filter((business) => getBusinessProductsCount(business) > 0);
    }

    if (sortBy === "default") return next;

    return [...next].sort((a, b) => {
      if (sortBy === "newest") {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
      if (sortBy === "rating") {
        return getBusinessScore(b) - getBusinessScore(a);
      }
      if (sortBy === "products") {
        return getBusinessProductsCount(b) - getBusinessProductsCount(a);
      }
      if (sortBy === "experience") {
        return (b.yearsOfExperience ?? 0) - (a.yearsOfExperience ?? 0);
      }
      return 0;
    });
  }, [items, roleFilter, verifiedOnly, hasProductsOnly, sortBy]);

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

  const openFilterSheet = () => {
    setDraftRoleFilter(roleFilter);
    setDraftSortBy(sortBy);
    setDraftVerifiedOnly(verifiedOnly);
    setDraftHasProductsOnly(hasProductsOnly);
    setFilterOpen(true);
  };

  const applyFilters = () => {
    setRoleFilter(draftRoleFilter);
    setSortBy(draftSortBy);
    setVerifiedOnly(draftVerifiedOnly);
    setHasProductsOnly(draftHasProductsOnly);
    setFilterOpen(false);
  };

  const clearFilters = () => {
    setDraftRoleFilter("ALL");
    setDraftSortBy("default");
    setDraftVerifiedOnly(false);
    setDraftHasProductsOnly(false);
    setRoleFilter("ALL");
    setSortBy("default");
    setVerifiedOnly(false);
    setHasProductsOnly(false);
    setFilterOpen(false);
  };

  const hasSheetFilters =
    sortBy !== "default" || verifiedOnly || hasProductsOnly;

  const hasActiveFilter = roleFilter !== "ALL" || hasSheetFilters;

  const activeFilterCount =
    (roleFilter !== "ALL" ? 1 : 0) +
    (sortBy !== "default" ? 1 : 0) +
    (verifiedOnly ? 1 : 0) +
    (hasProductsOnly ? 1 : 0);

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

  const hasQueryOrFilter =
    Boolean(debouncedSearch.trim()) ||
    roleFilter !== "ALL" ||
    sortBy !== "default" ||
    verifiedOnly ||
    hasProductsOnly;

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#f7f8f6] pb-28 text-[#1a1c1a]"
      dir="rtl"
    >
      <div className="sticky top-0 z-30 border-b border-[#e5eae6]/80 bg-[#f7f8f6]/95 backdrop-blur-xl">
        <header className="flex items-center justify-between px-2 py-1.5">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex size-10 items-center justify-center rounded-full transition hover:bg-black/4 active:scale-95"
            aria-label="بازگشت"
          >
            <ChevronLeft className="size-5 rotate-180 text-[#1a1c1a]" />
          </button>

          <h1 className="text-[15px] font-bold tracking-tight text-[#1a1c1a]">
            تأمین‌کنندگان
          </h1>

          <button
            type="button"
            onClick={openFilterSheet}
            className={cn(
              "relative flex size-10 items-center justify-center rounded-full transition active:scale-95",
              hasActiveFilter
                ? "bg-primary/10 text-primary hover:bg-primary/15"
                : "text-[#1a1c1a] hover:bg-black/4",
            )}
            aria-label="فیلترها"
          >
            <SlidersHorizontal className="size-4.5" />
            {hasActiveFilter ? (
              <span className="absolute left-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground ring-2 ring-[#f7f8f6]">
                {fa(activeFilterCount)}
              </span>
            ) : null}
          </button>
        </header>

        <div className="px-4 pb-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8a928a]" />
            <Input
              className="h-11 rounded-2xl border-0 bg-white pr-10 pl-10 text-[13px] text-[#1a1c1a] shadow-[0_1px_2px_rgba(26,28,26,0.04)] ring-1 ring-[#e5eae6] transition placeholder:text-[#9aa19a] focus-visible:ring-2 focus-visible:ring-primary/25"
              placeholder="جستجوی نام تأمین‌کننده یا محصول..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute left-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8a928a] transition hover:bg-[#f4f4f0] hover:text-[#1a1c1a]"
                aria-label="پاک کردن جستجو"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-0.5 overflow-x-auto px-2 scrollbar-none">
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
                    ? "border-b-2 border-primary font-bold text-primary"
                    : "border-b-2 border-transparent font-medium text-[#6e7a6f] hover:text-[#1a1c1a]",
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {hasSheetFilters && !isInitialLoading ? (
        <div className="flex items-center gap-2 overflow-x-auto border-b border-[#e5eae6]/70 bg-white/80 px-4 py-2 scrollbar-none">
          {sortBy !== "default" ? (
            <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
              {SORT_OPTIONS.find((o) => o.id === sortBy)?.label}
            </span>
          ) : null}
          {verifiedOnly ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
              <BadgeCheck className="size-3" />
              تأییدشده
            </span>
          ) : null}
          {hasProductsOnly ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
              <Package className="size-3" />
              دارای محصول
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setDraftSortBy("default");
              setDraftVerifiedOnly(false);
              setDraftHasProductsOnly(false);
              setSortBy("default");
              setVerifiedOnly(false);
              setHasProductsOnly(false);
            }}
            className="mr-auto shrink-0 text-[10px] font-semibold text-[#6e7a6f] transition hover:text-primary"
          >
            پاک کردن
          </button>
        </div>
      ) : null}

      <main className="pt-0">
        {isInitialLoading ? (
          <div className="divide-y divide-[#e5eae6] bg-white">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="px-4 py-4">
                <div className="mb-3.5 flex gap-3">
                  <Skeleton className="size-14 shrink-0 rounded-2xl" />
                  <div className="min-w-0 flex-1 space-y-2 pt-1">
                    <Skeleton className="h-4 w-36 rounded-md" />
                    <Skeleton className="h-3 w-24 rounded-md" />
                    <Skeleton className="h-3 w-32 rounded-md" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: 3 }).map((__, j) => (
                    <div key={j} className="min-w-0 space-y-1.5">
                      <Skeleton className="h-3 w-16 rounded" />
                      <Skeleton className="aspect-4/3 rounded-xl" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {!isInitialLoading && filteredItems.length === 0 ? (
          <div className="mx-4 mt-8 rounded-2xl bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(26,28,26,0.04)] ring-1 ring-[#e5eae6]">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#f4f4f0]">
              <UserRound className="size-7 text-[#bdcabc]" />
            </div>
            <p className="mt-4 text-sm font-bold">
              {hasQueryOrFilter
                ? "نتیجه‌ای پیدا نشد"
                : "هنوز تأمین‌کننده‌ای ثبت نشده"}
            </p>
            <p className="mt-1.5 text-xs leading-5 text-[#6e7a6f]">
              {hasQueryOrFilter
                ? "فیلتر یا عبارت دیگری را امتحان کنید"
                : "اولین تأمین‌کننده را ثبت کنید"}
            </p>
            {hasQueryOrFilter ? (
              <Button
                variant="outline"
                className="mt-5 rounded-xl"
                onClick={clearFilters}
              >
                پاک کردن فیلترها
              </Button>
            ) : canShowBecomeSupplier ? (
              <Button
                className="mt-5 rounded-xl bg-[#006a37] hover:bg-[#005229]"
                onClick={openSupplierApply}
              >
                ثبت‌نام تأمین‌کننده
              </Button>
            ) : null}
          </div>
        ) : null}

        {!isInitialLoading && filteredItems.length > 0 ? (
          <p className="px-4 py-2.5 text-[11px] font-medium text-[#6e7a6f]">
            {fa(filteredItems.length)} تأمین‌کننده
            {canLoadMore ? "+" : ""}
          </p>
        ) : null}

        <div className="divide-y divide-[#e5eae6] bg-white">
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
          <div ref={loadMoreRef} className="flex justify-center bg-white py-5">
            {isFetchingNextPage ? (
              <Loader2 className="size-5 animate-spin text-primary" />
            ) : null}
          </div>
        ) : null}

        {!isInitialLoading &&
        filteredItems.length > 0 &&
        canShowBecomeSupplier ? (
          <div className="mx-4 mt-4 mb-2 rounded-2xl border border-dashed border-[#cfd8d1] bg-white/80 px-4 py-4 text-center">
            <p className="text-[12px] font-semibold text-[#1a1c1a]">
              تأمین‌کننده هستید؟
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[#6e7a6f]">
              پروفایل خود را بسازید و به خریداران متصل شوید.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 rounded-xl border-primary/30 text-primary hover:bg-primary/5"
              onClick={openSupplierApply}
            >
              ثبت‌نام تأمین‌کننده
            </Button>
          </div>
        ) : null}
      </main>

      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent
          side="bottom"
          overlayClassName="z-[300]"
          className={cn(
            "z-[310] mx-auto max-h-[85vh] max-w-md rounded-t-2xl px-4 pb-5",
            "[&>button]:hidden",
          )}
        >
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-muted" />

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="absolute left-0 top-0 z-10 flex size-9 items-center justify-center rounded-full bg-muted/80 transition-colors hover:bg-muted"
              aria-label="بستن"
            >
              <X className="size-4 text-muted-foreground" />
            </button>

            <SheetHeader className="space-y-1 pt-1 text-right">
              <SheetTitle className="text-[15px]">فیلتر تأمین‌کنندگان</SheetTitle>
              <SheetDescription className="text-xs">
                مرتب‌سازی، تأیید هویت و نوع فعالیت
              </SheetDescription>
            </SheetHeader>
          </div>

          <div className="mt-4 space-y-5 overflow-y-auto pb-1 scrollbar-none">
            <div className="space-y-2.5">
              <p className="text-[13px] font-semibold text-foreground">
                مرتب‌سازی
              </p>
              <div className="flex flex-wrap gap-2">
                {SORT_OPTIONS.map((option) => {
                  const active = draftSortBy === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setDraftSortBy(option.id)}
                      className={cn(
                        "rounded-full border px-3.5 py-2 text-xs font-medium transition active:scale-[0.98]",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-[13px] font-semibold text-foreground">گزینه‌ها</p>
              <button
                type="button"
                onClick={() => setDraftVerifiedOnly((value) => !value)}
                className={cn(
                  "flex w-full items-center justify-between rounded-2xl border px-3.5 py-3.5 text-sm font-medium transition active:scale-[0.99]",
                  draftVerifiedOnly
                    ? "border-primary/35 bg-primary/5 text-foreground"
                    : "border-border bg-background text-muted-foreground",
                )}
              >
                <span className="inline-flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-xl",
                      draftVerifiedOnly ? "bg-primary/10" : "bg-muted",
                    )}
                  >
                    <BadgeCheck className="size-4 text-primary" />
                  </span>
                  فقط تأمین‌کنندگان تأییدشده
                </span>
                <span
                  dir="ltr"
                  className={cn(
                    "relative h-5 w-9 rounded-full transition",
                    draftVerifiedOnly ? "bg-primary" : "bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition",
                      draftVerifiedOnly && "translate-x-4",
                    )}
                  />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDraftHasProductsOnly((value) => !value)}
                className={cn(
                  "flex w-full items-center justify-between rounded-2xl border px-3.5 py-3.5 text-sm font-medium transition active:scale-[0.99]",
                  draftHasProductsOnly
                    ? "border-primary/35 bg-primary/5 text-foreground"
                    : "border-border bg-background text-muted-foreground",
                )}
              >
                <span className="inline-flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-xl",
                      draftHasProductsOnly ? "bg-primary/10" : "bg-muted",
                    )}
                  >
                    <Package className="size-4 text-primary" />
                  </span>
                  فقط دارای محصول
                </span>
                <span
                  dir="ltr"
                  className={cn(
                    "relative h-5 w-9 rounded-full transition",
                    draftHasProductsOnly ? "bg-primary" : "bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition",
                      draftHasProductsOnly && "translate-x-4",
                    )}
                  />
                </span>
              </button>
            </div>

            <div className="space-y-2.5">
              <p className="text-[13px] font-semibold text-foreground">
                نوع فعالیت
              </p>
              <div className="flex flex-wrap gap-2">
                {availableRoleFilters.map((filter) => {
                  const active = draftRoleFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setDraftRoleFilter(filter.id)}
                      className={cn(
                        "rounded-full border px-3.5 py-2 text-xs font-medium transition active:scale-[0.98]",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground",
                      )}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={clearFilters}
                className="flex-1 rounded-xl border border-border py-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted/50 active:scale-[0.99]"
              >
                پاک کردن
              </button>
              <button
                type="button"
                onClick={applyFilters}
                className="flex-[1.4] rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.99]"
              >
                اعمال فیلتر
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

const SupplyRequestBanner = ({ onRequest }: { onRequest: () => void }) => (
  <section className="relative mx-4 my-3.5 overflow-hidden rounded-2xl bg-linear-to-l from-[#006a37] to-[#0B8F4D] p-4 text-white shadow-[0_8px_24px_rgba(0,106,55,0.16)]">
    <div className="pointer-events-none absolute -left-8 -top-10 size-32 rounded-full bg-white/10" />
    <div className="pointer-events-none absolute -bottom-12 left-16 size-28 rounded-full bg-white/5" />

    <div className="relative flex items-start gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
        <Megaphone className="size-5 text-white" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold text-white/75">خرید عمده</p>
        <h2 className="mt-0.5 text-[14px] font-bold leading-6">
          درخواست تأمین ثبت کنید
        </h2>
        <p className="mt-1 text-[11px] leading-5 text-white/80">
          تأمین‌کنندگان مناسب برایتان پیشنهاد می‌فرستند.
        </p>
      </div>
    </div>

    <button
      type="button"
      onClick={onRequest}
      className="relative mt-3.5 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-white text-[12px] font-bold text-[#006a37] shadow-sm transition hover:bg-white/95 active:scale-[0.99]"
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
      className="group block bg-white px-4 py-4 transition hover:bg-[#fafbfa] active:bg-[#f4f4f0]"
    >
      <div className="mb-3.5 flex items-start gap-3">
        <div
          className={cn(
            "relative size-14 shrink-0 overflow-hidden rounded-2xl bg-[#f4f4f0]",
            isPremium
              ? "ring-2 ring-amber-300/80"
              : isVerified
                ? "ring-2 ring-primary/25"
                : "ring-1 ring-[#e5eae6]",
          )}
        >
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-primary/10 text-primary">
              <span className="text-[14px] font-black">
                {profileInitials({ firstName: name })}
              </span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-[15px] font-bold leading-6 text-[#1a1c1a]">
                  {name}
                </h3>

                {isPremium ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200/80">
                    <BadgeCheck className="size-3 fill-amber-500 text-amber-500" />
                    برتر
                  </span>
                ) : isVerified ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                    <BadgeCheck className="size-3" />
                    تأیید شده
                  </span>
                ) : null}
              </div>

              {roleLine ? (
                <p className="mt-1 flex items-center gap-1 text-[11px] leading-4 text-[#6e7a6f]">
                  <Building2 className="size-3.5 shrink-0 opacity-70" />
                  <span className="truncate">{roleLine}</span>
                </p>
              ) : null}

              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-4 text-[#6e7a6f]">
                {location ? (
                  <span className="inline-flex min-w-0 items-center gap-0.5">
                    <MapPin className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{location}</span>
                  </span>
                ) : null}
                {location && showRating ? (
                  <span className="text-[#c5cbc5]">·</span>
                ) : null}
                {showRating ? (
                  <span className="inline-flex items-center gap-0.5">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-bold tabular-nums text-[#1a1c1a]">
                      {formatScore(averageScore)}
                    </span>
                    <span className="tabular-nums">({fa(reviewsCount)})</span>
                  </span>
                ) : null}
                {productsCount > 0 ? (
                  <>
                    {(location || showRating) && (
                      <span className="text-[#c5cbc5]">·</span>
                    )}
                    <span className="inline-flex items-center gap-0.5 tabular-nums">
                      <Package className="size-3.5 shrink-0 opacity-70" />
                      {fa(productsCount)} محصول
                    </span>
                  </>
                ) : null}
              </div>
            </div>

            <ChevronLeft className="mt-1 size-4 shrink-0 text-[#c5cbc5] transition group-hover:text-primary" />
          </div>
        </div>
      </div>

      {preview.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {preview.map((product, index) => {
            const cover = resolveStorageUrl(product.coverImage);
            const isLast = index === preview.length - 1;
            const showPlus = isLast && remaining > 0;

            return (
              <div key={product.id} className="min-w-0">
                <p className="mb-1.5 line-clamp-1 text-center text-[11px] font-semibold leading-4 text-[#1a1c1a]">
                  {product.title || "محصول"}
                </p>
                <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-[#f4f4f0] ring-1 ring-[#e5eae6]/80">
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
                    <div className="absolute inset-0 flex items-center justify-center bg-[#1a1c1a]/55 backdrop-blur-[1px]">
                      <span className="text-[16px] font-black tabular-nums text-white">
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
        <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#e5eae6] bg-[#fafbfa] py-5">
          <Package className="size-4 text-[#bdcabc]" />
          <span className="text-[11px] font-medium text-[#6e7a6f]">
            بدون محصول
          </span>
        </div>
      )}
    </Link>
  );
};
