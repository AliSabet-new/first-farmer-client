"use client";

import { useState, useSyncExternalStore } from "react";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronRight,
  Eye,
  MapPin,
  Package,
  PackageCheck,
  Phone,
  ShoppingCart,
  Sprout,
  Star,
  Truck,
  Warehouse,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useBusinessBySlug,
  useBusinessEquipmentByBusiness,
  useBusinessProductsByOwner,
  useBusinessReviewsByOwner,
  useCreateBusinessReview,
} from "@/features/businesses/api/use-business-by-slug.api";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import { BusinessMediaHero } from "@/features/businesses/components/business-media-hero.view";
import { BusinessRequestSheet } from "@/features/businesses/components/business-request-sheet.view";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { resolveBusinessDisplayName } from "@/features/businesses/utils/business-display-name";
import { EquipmentRequestSheet } from "@/features/equipment/components/equipment-request-sheet.view";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { ProductGridCard } from "@/features/products/components/product-grid-card/product-grid-card.view";
import { useProfile } from "@/features/profile/api/use-profile.api";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { SupplierTrustBadge } from "@/features/trust/components/supplier-trust-badge.view";
import { TRUST_LEVEL_SHORT } from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";
import { asStringList } from "@/lib/as-string-list";
import { toast } from "sonner";

export type BusinessDetailViewProps = {
  slug: string;
};

type ProfileTabId = "details" | "products" | "equipment" | "reviews";

const faNumber = (value: number) => value.toLocaleString("fa-IR");

const formatMemberSince = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("fa-IR", { year: "numeric", month: "long" });
};

const formatScore = (score: number) =>
  score.toLocaleString("fa-IR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

const StarRow = ({
  score,
  size = "size-3.5",
}: {
  score: number;
  size?: string;
}) => (
  <div
    className="flex items-center gap-0.5"
    dir="ltr"
    aria-label={`امتیاز ${score} از ۵`}
  >
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={`${size} ${
          star <= Math.round(score)
            ? "fill-amber-400 text-amber-400"
            : "fill-muted text-muted-foreground/25"
        }`}
      />
    ))}
  </div>
);

const EmptyState = ({
  icon: Icon,
  message,
}: {
  icon: typeof Package;
  message: string;
}) => (
  <div className="flex flex-col items-center px-6 py-16 text-center">
    <div className="flex size-14 items-center justify-center rounded-full bg-muted/60">
      <Icon className="size-6 text-muted-foreground/50" />
    </div>
    <p className="mt-3 text-[13px] text-muted-foreground">{message}</p>
  </div>
);

export const BusinessDetailView = ({ slug }: BusinessDetailViewProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { data: business, isLoading, isError } = useBusinessBySlug(slug);
  const { data: myBusinesses = [] } = useMyBusinesses(Boolean(profile?.id));
  const [requestOpen, setRequestOpen] = useState(false);
  const TAB_IDS = ["details", "products", "equipment", "reviews"] as const;
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(TAB_IDS).withDefault("details"),
  );
  const scrolled = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("scroll", onStoreChange, { passive: true });
      return () => window.removeEventListener("scroll", onStoreChange);
    },
    () => window.scrollY > 40,
    () => false,
  );
  const businessKind =
    business?.kind === "DRONE" ||
    business?.kind === "COMBINE" ||
    business?.kind === "SUPPLIER"
      ? business.kind
      : business?.applicationCategory === "DRONE" ||
          business?.applicationCategory === "COMBINE" ||
          business?.applicationCategory === "SUPPLIER"
        ? business.applicationCategory
        : "SUPPLIER";
  const isEquipmentBusiness =
    businessKind === "DRONE" || businessKind === "COMBINE";
  const activeTab: ProfileTabId =
    tab === "equipment" && !isEquipmentBusiness
      ? "details"
      : tab === "products" && isEquipmentBusiness
        ? "details"
        : tab;
  const productsQuery = useBusinessProductsByOwner(
    {
      businessId: business?.id,
      ownerUserId: business?.ownerUserId,
    },
    activeTab === "products" && !isEquipmentBusiness,
  );
  const equipmentQuery = useBusinessEquipmentByBusiness(
    business?.id,
    activeTab === "equipment" && isEquipmentBusiness,
  );
  const reviewsQuery = useBusinessReviewsByOwner(
    business?.id,
    activeTab === "reviews",
  );
  const createReviewMutation = useCreateBusinessReview(business?.id ?? 0);
  const [reviewScore, setReviewScore] = useState(0);
  const [reviewBody, setReviewBody] = useState("");
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const mergedBusiness = ((myBusinesses.find(
    (item) =>
      item.id === business?.id || (item.slug && item.slug === business?.slug),
  ) as typeof business) ?? business) as NonNullable<typeof business>;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md bg-[#f6f8f6] pb-10" dir="rtl">
        <Skeleton className="h-40 w-full rounded-none" />
        <div className="space-y-3 px-5">
          <Skeleton className="-mt-9 size-16 rounded-full border-4 border-[#f6f8f6]" />
          <Skeleton className="h-7 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="mt-6 h-14 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !business) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">تأمین‌کننده یافت نشد</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/suppliers")}
        >
          بازگشت
        </Button>
      </div>
    );
  }

  const owner = mergedBusiness.owner;
  const businessName = resolveBusinessDisplayName(mergedBusiness);
  const ownerName = owner ? profileDisplayName(owner) : null;
  const location = [mergedBusiness.cityName, mergedBusiness.provinceName]
    .filter(Boolean)
    .join("، ");
  const avatarUrl = resolveStorageUrl(
    mergedBusiness.media?.logoUrl ||
      mergedBusiness.logoPath ||
      mergedBusiness.logoUrl ||
      owner?.avatar ||
      mergedBusiness.media?.ownerAvatarUrl,
  );
  const coverUrl = resolveStorageUrl(
    mergedBusiness.media?.coverUrl || mergedBusiness.coverPath,
  );
  const galleryUrls =
    mergedBusiness.media?.galleryUrls ??
    mergedBusiness.media?.gallery?.map((item) => item.url) ??
    mergedBusiness.galleryPaths ??
    [];
  const introVideo =
    mergedBusiness.media?.video ?? mergedBusiness.video ?? null;
  const productsCount = mergedBusiness.productsCount ?? 0;
  const stats = mergedBusiness.stats;
  const interestTags = asStringList(mergedBusiness.interestTags);
  const memberSince = formatMemberSince(mergedBusiness.createdAt);
  const trustLevel =
    mergedBusiness.trustLevel ??
    (owner?.isVerified || mergedBusiness.status === "ACTIVE" ? 1 : 0);
  const contactPhone = isEquipmentBusiness
    ? mergedBusiness.contactPhone?.trim() || null
    : null;
  const ownerProfileHref = owner?.id ? `/users/${owner.id}` : null;
  const isOwnBusiness =
    Boolean(profile?.id) &&
    (mergedBusiness.ownerUserId === profile?.id || owner?.id === profile?.id);
  const hasDetailContent =
    Boolean(mergedBusiness.description) ||
    Boolean(mergedBusiness.capacityNotes) ||
    Boolean(mergedBusiness.coverageNotes) ||
    interestTags.length > 0;
  const equipmentCount = mergedBusiness.equipmentCount ?? 0;
  const trustLabel =
    trustLevel >= 2 ? (TRUST_LEVEL_SHORT[trustLevel] ?? null) : null;
  const products = productsQuery.data?.items ?? [];
  const productsTotal = productsQuery.data?.total ?? productsCount;
  const equipmentItems = equipmentQuery.data?.items ?? [];
  const equipmentTotal = equipmentQuery.data?.total ?? equipmentCount;
  const reviewsStats = reviewsQuery.data?.stats;
  const recentReviews = reviewsQuery.data?.reviews ?? [];

  const tabs = [
    { id: "details" as const, label: "جزئیات" },
    ...(isEquipmentBusiness
      ? [
          {
            id: "equipment" as const,
            label:
              equipmentTotal > 0
                ? `ماشین‌ها · ${faNumber(equipmentTotal)}`
                : "ماشین‌ها",
          },
        ]
      : [
          {
            id: "products" as const,
            label:
              productsTotal > 0
                ? `محصولات · ${faNumber(productsTotal)}`
                : "محصولات",
          },
        ]),
    {
      id: "reviews" as const,
      label:
        (reviewsStats?.reviewsCount ?? stats?.reviewsCount ?? 0) > 0
          ? `نظرات · ${faNumber(reviewsStats?.reviewsCount ?? stats?.reviewsCount ?? 0)}`
          : "نظرات",
    },
  ] as const;

  const avatarNode = (
    <Avatar className="size-16 border-[3px] border-[#f6f8f6] shadow-[0_8px_24px_rgba(15,40,20,0.12)] transition duration-200 group-hover:shadow-[0_10px_28px_rgba(15,40,20,0.16)] group-active:scale-[0.98]">
      {avatarUrl ? (
        <AvatarImage src={avatarUrl} alt="" className="object-cover" />
      ) : null}
      <AvatarFallback className="bg-emerald-100 text-lg font-bold text-emerald-800">
        {profileInitials({ firstName: businessName })}
      </AvatarFallback>
    </Avatar>
  );

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#f6f8f6] pb-28 text-foreground"
      dir="rtl"
    >
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-30 mx-auto w-full max-w-md transition-all duration-300",
          scrolled
            ? "border-b border-black/5 bg-[#f6f8f6]/95 backdrop-blur-md"
            : "bg-transparent",
        )}
      >
        <div className="flex items-center gap-2.5 px-3 py-3">
          <button
            type="button"
            onClick={() => router.back()}
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full transition",
              scrolled
                ? "bg-black/[0.04] text-foreground hover:bg-black/[0.07]"
                : "bg-black/55 text-white shadow-sm backdrop-blur-md hover:bg-black/65",
            )}
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div
            className={cn(
              "min-w-0 flex-1 transition-opacity duration-200",
              scrolled ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <p className="truncate text-[15px] font-bold text-foreground">
              {businessName}
            </p>
          </div>
        </div>
      </header>

      <main>
        <BusinessMediaHero
          coverUrl={coverUrl}
          galleryUrls={galleryUrls}
          video={introVideo}
          className="h-40!"
        />

        {/* Identity — name below banner so it never fights the video */}
        <section className="relative z-10 -mt-8 px-5">
          <div className="flex items-end justify-between gap-3">
            {ownerProfileHref ? (
              <Link
                href={ownerProfileHref}
                className="group shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
                aria-label="مشاهده پروفایل کاربری"
              >
                {avatarNode}
              </Link>
            ) : (
              <div className="shrink-0">{avatarNode}</div>
            )}

            {stats?.averageScore != null ? (
              <button
                type="button"
                onClick={() => setTab("reviews")}
                className="mb-1 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1.5 text-[12px] font-medium shadow-sm ring-1 ring-black/[0.04] transition hover:text-emerald-700"
              >
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                <span className="tabular-nums text-foreground">
                  {formatScore(stats.averageScore)}
                </span>
                <span className="text-muted-foreground">
                  ({faNumber(stats.reviewsCount)})
                </span>
              </button>
            ) : null}
          </div>

          <div className="mt-3.5 space-y-1.5">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="text-[1.35rem] font-bold leading-tight tracking-tight text-foreground">
                {businessName}
              </h1>
              {trustLevel >= 2 ? (
                <SupplierTrustBadge trustLevel={trustLevel} size="md" />
              ) : null}
              {mergedBusiness.status && mergedBusiness.status !== "ACTIVE" ? (
                <BusinessStatusBadge status={mergedBusiness.status} size="sm" />
              ) : null}
            </div>

            {trustLabel ? (
              <p className="text-[11px] font-semibold text-emerald-700">
                {trustLabel}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
              {location ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5 opacity-60" />
                  {location}
                </span>
              ) : null}
              {memberSince ? (
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-3.5 opacity-60" />
                  از {memberSince}
                </span>
              ) : null}
              {ownerName ? (
                <span className="truncate text-muted-foreground/80">
                  مالک: {ownerName}
                </span>
              ) : null}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="mx-5 mt-5 grid grid-cols-3 overflow-hidden rounded-2xl bg-white/80 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]">
          {(
            [
              {
                icon: Package,
                value: faNumber(
                  isEquipmentBusiness ? equipmentTotal : productsTotal,
                ),
                label: isEquipmentBusiness ? "ماشین" : "محصول",
              },
              {
                icon: PackageCheck,
                value: faNumber(stats?.completedOrders ?? 0),
                label: "سفارش",
              },
              {
                icon: Eye,
                value: faNumber(stats?.totalViews ?? 0),
                label: "بازدید",
              },
            ] as const
          ).map((stat, index) => (
            <div
              key={stat.label}
              className={cn(
                "px-2 py-3.5 text-center",
                index > 0 && "border-r border-black/[0.04]",
              )}
            >
              <p className="text-[15px] font-bold tabular-nums tracking-tight">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
                {stat.label}
              </p>
            </div>
          ))}
        </section>

        {/* Tabs */}
        <div className="sticky top-[57px] z-10 mt-5 bg-[#f6f8f6]/95 px-5 pb-0 pt-1 backdrop-blur-md">
          <div className="flex gap-1 rounded-2xl bg-black/[0.035] p-1">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex-1 rounded-xl py-2 text-[11px] font-bold transition",
                  activeTab === item.id
                    ? "bg-white text-emerald-900 shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        {activeTab === "details" ? (
          <div className="space-y-3 px-5 py-4">
            {mergedBusiness.description ? (
              <section className="rounded-2xl bg-white/80 p-4 ring-1 ring-black/[0.04]">
                <h3 className="text-[12px] font-bold text-emerald-900/70">
                  درباره
                </h3>
                <p className="mt-2 text-[13px] leading-7 text-foreground/80">
                  {mergedBusiness.description}
                </p>
              </section>
            ) : null}

            {interestTags.length > 0 ? (
              <section className="rounded-2xl bg-white/80 p-4 ring-1 ring-black/[0.04]">
                <h3 className="flex items-center gap-1.5 text-[12px] font-bold text-emerald-900/70">
                  <Sprout className="size-3.5" />
                  تخصص‌ها
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {interestTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </section>
            ) : null}

            {mergedBusiness.capacityNotes || mergedBusiness.coverageNotes ? (
              <section className="overflow-hidden rounded-2xl bg-white/80 ring-1 ring-black/[0.04]">
                {mergedBusiness.capacityNotes ? (
                  <div className="flex gap-3 p-4">
                    <Warehouse className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                    <div>
                      <p className="text-[12px] font-bold text-emerald-900/70">
                        ظرفیت تأمین
                      </p>
                      <p className="mt-1 text-[12px] leading-6 text-foreground/75">
                        {mergedBusiness.capacityNotes}
                      </p>
                    </div>
                  </div>
                ) : null}
                {mergedBusiness.capacityNotes &&
                mergedBusiness.coverageNotes ? (
                  <div className="mx-4 border-t border-black/[0.04]" />
                ) : null}
                {mergedBusiness.coverageNotes ? (
                  <div className="flex gap-3 p-4">
                    <Truck className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                    <div>
                      <p className="text-[12px] font-bold text-emerald-900/70">
                        پوشش جغرافیایی
                      </p>
                      <p className="mt-1 text-[12px] leading-6 text-foreground/75">
                        {mergedBusiness.coverageNotes}
                      </p>
                    </div>
                  </div>
                ) : null}
              </section>
            ) : null}

            {!hasDetailContent ? (
              <EmptyState icon={Sprout} message="جزئیاتی ثبت نشده است" />
            ) : null}
          </div>
        ) : null}

        {activeTab === "equipment" ? (
          equipmentQuery.isLoading ? (
            <div className="space-y-2 px-5 py-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-24 rounded-2xl" />
              ))}
            </div>
          ) : equipmentTotal === 0 ? (
            <EmptyState icon={Truck} message="پهپاد یا کمباینی ثبت نشده" />
          ) : (
            <div className="space-y-2 px-5 py-4">
              {equipmentItems.map((item) => {
                const cover = resolveStorageUrl(item.coverImage);
                return (
                  <Link
                    key={item.id}
                    href={`/equipment/${item.id}`}
                    className="flex gap-3 rounded-2xl bg-white/80 p-3 ring-1 ring-black/[0.04] transition active:scale-[0.99]"
                  >
                    <div className="relative size-[4.25rem] shrink-0 overflow-hidden rounded-xl bg-muted">
                      {cover ? (
                        <Image
                          src={cover}
                          alt=""
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-muted-foreground">
                          <Truck className="size-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 self-center">
                      <p className="text-[10px] font-bold tracking-wide text-emerald-700">
                        {item.equipmentKind === "DRONE" ? "پهپاد" : "کمباین"}
                      </p>
                      <p className="mt-0.5 truncate text-[13px] font-semibold">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[12px] font-bold text-emerald-800">
                        {formatPrice(item.priceRate)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        ) : null}

        {activeTab === "products" ? (
          productsQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-3 px-4 py-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[3/4] rounded-md" />
              ))}
            </div>
          ) : productsTotal === 0 ? (
            <EmptyState icon={Package} message="هنوز محصولی ثبت نشده" />
          ) : (
            <div className="grid grid-cols-2 gap-3 px-4 py-4">
              {products.map((product) => (
                <ProductGridCard key={product.id} item={product} />
              ))}
            </div>
          )
        ) : null}

        {activeTab === "reviews" ? (
          reviewsQuery.isLoading ? (
            <div className="space-y-2 px-5 py-4">
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
            </div>
          ) : (
            <div className="space-y-3 px-5 py-4">
              {(reviewsStats?.averageScore ?? stats?.averageScore) != null ? (
                <div className="flex items-center justify-between rounded-2xl bg-white/80 px-4 py-4 ring-1 ring-black/[0.04]">
                  <div>
                    <p className="text-[1.75rem] font-bold tabular-nums leading-none">
                      {formatScore(
                        reviewsStats?.averageScore ?? stats?.averageScore ?? 0,
                      )}
                    </p>
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      از{" "}
                      {faNumber(
                        reviewsStats?.reviewsCount ?? stats?.reviewsCount ?? 0,
                      )}{" "}
                      نظر
                    </p>
                  </div>
                  <StarRow
                    score={
                      reviewsStats?.averageScore ?? stats?.averageScore ?? 0
                    }
                    size="size-4"
                  />
                </div>
              ) : null}

              {profile?.id && !isOwnBusiness ? (
                reviewSubmitted ? (
                  <div className="rounded-2xl bg-emerald-50 px-4 py-5 text-center ring-1 ring-emerald-100">
                    <p className="text-[13px] font-semibold text-emerald-800">
                      نظر شما ثبت شد
                    </p>
                    <p className="mt-1 text-[11px] text-emerald-700/70">
                      پس از بررسی نمایش داده خواهد شد
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-white/80 px-4 py-4 ring-1 ring-black/[0.04]">
                    <p className="mb-3 text-[13px] font-bold">
                      نظر خود را بنویسید
                    </p>
                    <div className="mb-3 flex items-center gap-1" dir="ltr">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewScore(star)}
                          onMouseEnter={() => setReviewHover(star)}
                          onMouseLeave={() => setReviewHover(0)}
                          className="transition"
                          aria-label={`امتیاز ${star}`}
                        >
                          <Star
                            className={cn(
                              "size-6",
                              star <= (reviewHover || reviewScore)
                                ? "fill-amber-400 text-amber-400"
                                : "fill-muted text-muted-foreground/30",
                            )}
                          />
                        </button>
                      ))}
                    </div>
                    <Textarea
                      placeholder="تجربه خود از همکاری با این کسب‌وکار را بنویسید..."
                      className="min-h-[80px] resize-none rounded-xl border-black/8 bg-[#f6f8f6] text-[13px]"
                      value={reviewBody}
                      onChange={(e) => setReviewBody(e.target.value)}
                      maxLength={2000}
                      dir="rtl"
                    />
                    <Button
                      className="mt-2.5 h-10 w-full rounded-xl bg-emerald-700 text-[13px] font-bold hover:bg-emerald-800"
                      disabled={
                        createReviewMutation.isPending ||
                        (reviewScore === 0 && reviewBody.trim().length < 10)
                      }
                      onClick={async () => {
                        try {
                          await createReviewMutation.mutateAsync({
                            score: reviewScore > 0 ? reviewScore : undefined,
                            body: reviewBody.trim() || undefined,
                          });
                          setReviewSubmitted(true);
                        } catch (err) {
                          toast.error(
                            err instanceof Error
                              ? err.message
                              : "خطا در ثبت نظر",
                          );
                        }
                      }}
                    >
                      {createReviewMutation.isPending
                        ? "در حال ثبت..."
                        : "ثبت نظر"}
                    </Button>
                  </div>
                )
              ) : null}

              {recentReviews.length === 0 ? (
                <EmptyState icon={Star} message="هنوز نظری ثبت نشده" />
              ) : (
                <div className="space-y-2">
                  {recentReviews.map((review) => (
                    <article
                      key={review.id}
                      className="rounded-2xl bg-white/80 px-4 py-3.5 ring-1 ring-black/[0.04]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[12px] font-bold">
                          {profileDisplayName(review.user)}
                        </p>
                        {review.score != null && review.score > 0 ? (
                          <StarRow score={review.score} size="size-3" />
                        ) : null}
                      </div>
                      {review.body ? (
                        <p className="mt-2 text-[12px] leading-6 text-foreground/75">
                          {review.body}
                        </p>
                      ) : null}
                      <p className="mt-2 text-[10px] text-muted-foreground/60">
                        {new Date(review.createdAt ?? "").toLocaleDateString(
                          "fa-IR",
                        )}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )
        ) : null}
      </main>

      {!isOwnBusiness ? (
        <footer className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-black/5 bg-[#f6f8f6]/95 px-4 py-3 backdrop-blur-md">
          <div className="flex gap-2">
            {contactPhone ? (
              <Button
                asChild
                variant="outline"
                className="size-11 shrink-0 rounded-2xl border-black/8 bg-white p-0 shadow-none"
              >
                <a
                  href={`tel:${contactPhone}`}
                  aria-label={
                    isEquipmentBusiness
                      ? "تماس با ارائه‌دهنده"
                      : "تماس با تأمین‌کننده"
                  }
                >
                  <Phone className="size-4" />
                </a>
              </Button>
            ) : null}
            <Button
              className="h-11 flex-1 rounded-2xl bg-emerald-700 text-[13px] font-bold hover:bg-emerald-800"
              onClick={() => setRequestOpen(true)}
            >
              {isEquipmentBusiness ? (
                "درخواست مستقیم"
              ) : (
                <>
                  <ShoppingCart className="size-4" />
                  درخواست مستقیم
                </>
              )}
            </Button>
          </div>
        </footer>
      ) : (
        <footer className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-black/5 bg-[#f6f8f6]/95 px-4 py-3 backdrop-blur-md">
          <Button
            asChild
            variant="outline"
            className="h-11 w-full rounded-2xl border-black/8 bg-white"
          >
            <Link href={`/profile/business/${business.id}`}>
              مدیریت این کسب‌وکار
            </Link>
          </Button>
        </footer>
      )}

      {!isOwnBusiness ? (
        isEquipmentBusiness ? (
          <EquipmentRequestSheet
            open={requestOpen}
            onOpenChange={setRequestOpen}
            equipmentKind={businessKind}
            targetBusinessId={business.id}
            visibility="DIRECT"
            defaultTitle={`درخواست از ${businessName}`}
          />
        ) : (
          <BusinessRequestSheet
            open={requestOpen}
            onOpenChange={setRequestOpen}
            businessId={business.id}
            businessName={businessName}
            visibility="DIRECT"
          />
        )
      ) : null}
    </div>
  );
};
