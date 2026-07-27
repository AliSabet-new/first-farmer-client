"use client";

import { useState } from "react";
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
  User,
  Warehouse,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessBySlug } from "@/features/businesses/api/use-business-by-slug.api";
import { BusinessRequestSheet } from "@/features/businesses/components/business-request-sheet.view";
import { EquipmentRequestSheet } from "@/features/equipment/components/equipment-request-sheet.view";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import {
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { SupplierTrustBadge } from "@/features/trust/components/supplier-trust-badge.view";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { cn } from "@/lib/utils";
import { asStringList } from "@/lib/as-string-list";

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
            : "fill-muted text-muted-foreground/30"
        }`}
      />
    ))}
  </div>
);

export const BusinessDetailView = ({ slug }: BusinessDetailViewProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { data: business, isLoading, isError } = useBusinessBySlug(slug);
  const [requestOpen, setRequestOpen] = useState(false);
  const [tab, setTab] = useState<ProfileTabId>("details");

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-6">
        <Skeleton className="h-40 w-full" />
        <div className="space-y-4 px-4">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !business) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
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

  const owner = business.owner;
  const displayName = owner ? profileDisplayName(owner) : business.name;
  const location = [business.cityName, business.provinceName]
    .filter(Boolean)
    .join("، ");
  const avatarUrl = resolveStorageUrl(
    business.media?.logoUrl ||
      business.logoPath ||
      business.logoUrl ||
      owner?.avatar ||
      business.media?.ownerAvatarUrl,
  );
  const coverUrl = resolveStorageUrl(
    business.media?.coverUrl || business.coverPath,
  );
  const galleryUrls =
    business.media?.galleryUrls ??
    business.media?.gallery?.map((item) => item.url) ??
    business.galleryPaths ??
    [];
  const introVideo = business.media?.video ?? business.video ?? null;
  const products = business.products ?? [];
  const productsCount = business.productsCount ?? products.length;
  const stats = business.stats;
  const interestTags = asStringList(business.interestTags);
  const recentReviews = business.recentReviews ?? [];
  const memberSince = formatMemberSince(business.createdAt);
  const trustLevel =
    business.trustLevel ?? (owner?.isVerified || business.status === "ACTIVE" ? 1 : 0);
  const contactPhone = business.contactPhone?.trim() || null;
  const isOwnBusiness =
    Boolean(profile?.id) &&
    (business.ownerUserId === profile?.id || owner?.id === profile?.id);
  const businessKind =
    business.kind === "DRONE" ||
    business.kind === "COMBINE" ||
    business.kind === "SUPPLIER"
      ? business.kind
      : business.applicationCategory === "DRONE" ||
          business.applicationCategory === "COMBINE" ||
          business.applicationCategory === "SUPPLIER"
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

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28"
      dir="rtl"
    >
      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="truncate text-[15px] font-bold">
            {isEquipmentBusiness
              ? businessKind === "DRONE"
                ? "پروفایل خدمات پهپاد"
                : "پروفایل خدمات کمباین"
              : "پروفایل تأمین‌کننده"}
          </h1>
        </div>
      </header>

      <main>
        {/* Hero — cover image or brand gradient */}
        <div className="relative h-36 overflow-hidden bg-gradient-to-l from-primary via-primary/85 to-secondary">
          {coverUrl ? (
            <Image src={coverUrl} alt="" fill unoptimized className="object-cover" />
          ) : (
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 120%, rgba(255,255,255,0.5) 0, transparent 45%), radial-gradient(circle at 85% -20%, rgba(255,255,255,0.35) 0, transparent 40%)",
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
          {trustLevel >= 1 ? (
            <span className="absolute left-4 top-3">
              <SupplierTrustBadge trustLevel={trustLevel} showLabel />
            </span>
          ) : null}
        </div>

        <div className="px-4">
          <div className="-mt-10 flex items-end justify-between">
            <Avatar className="size-20 border-4 border-background shadow-md">
              {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt="" className="object-cover" />
              ) : null}
              <AvatarFallback className="bg-muted text-xl font-semibold text-muted-foreground">
                {profileInitials(owner ?? { firstName: displayName })}
              </AvatarFallback>
            </Avatar>
            {stats?.averageScore != null ? (
              <div className="mb-1 flex items-center gap-1.5">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-bold">
                  {formatScore(stats.averageScore)}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  ({faNumber(stats.reviewsCount)} نظر)
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="truncate text-lg font-bold">{displayName}</h2>
              <BusinessStatusBadge status={business.status} size="md" />
              <SupplierTrustBadge trustLevel={trustLevel} size="md" />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
              {location ? (
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {location}
                </span>
              ) : null}
              {memberSince ? (
                <span className="flex items-center gap-1">
                  <CalendarDays className="size-3.5" />
                  عضو از {memberSince}
                </span>
              ) : null}
            </div>
          </div>

          {/* Quick actions */}
          <div className="mt-4 flex gap-2">
            {contactPhone ? (
              <Button asChild variant="outline" size="sm" className="flex-1">
                <a href={`tel:${contactPhone}`}>
                  <Phone className="size-4" />
                  تماس
                </a>
              </Button>
            ) : null}
            {owner?.id ? (
              <Button asChild variant="outline" size="sm" className="flex-1">
                <Link href={`/users/${owner.id}`}>
                  <User className="size-4" />
                  پروفایل کاربری
                </Link>
              </Button>
            ) : null}
          </div>
        </div>

        {/* Trust stats — divider row, no boxes */}
        <div className="mt-5 flex items-center justify-around border-y border-border py-3 text-center">
          <div>
            <div className="flex items-center justify-center gap-1">
              <Package className="size-3.5 text-primary" />
              <p className="text-sm font-bold tabular-nums">
                {faNumber(
                  isEquipmentBusiness
                    ? (business.equipmentCount ??
                        business.equipmentOfferings?.length ??
                        0)
                    : productsCount,
                )}
              </p>
            </div>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              {isEquipmentBusiness ? "ماشین فعال" : "محصول فعال"}
            </p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1">
              <PackageCheck className="size-3.5 text-primary" />
              <p className="text-sm font-bold tabular-nums">
                {faNumber(stats?.completedOrders ?? 0)}
              </p>
            </div>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              سفارش موفق
            </p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1">
              <Eye className="size-3.5 text-primary" />
              <p className="text-sm font-bold tabular-nums">
                {faNumber(stats?.totalViews ?? 0)}
              </p>
            </div>
            <p className="mt-0.5 text-[10px] text-muted-foreground">بازدید</p>
          </div>
        </div>

        {/* Tabs — underline style; kind-specific */}
        <div className="sticky top-[57px] z-10 flex border-b border-border bg-background/95 px-4 backdrop-blur">
          {(
            [
              { id: "details" as const, label: "جزئیات" },
              ...(isEquipmentBusiness
                ? [
                    {
                      id: "equipment" as const,
                      label:
                        (business.equipmentCount ??
                          business.equipmentOfferings?.length ??
                          0) > 0
                          ? `ماشین‌ها (${faNumber(business.equipmentCount ?? business.equipmentOfferings?.length ?? 0)})`
                          : "ماشین‌ها",
                    },
                  ]
                : [
                    {
                      id: "products" as const,
                      label:
                        productsCount > 0
                          ? `محصولات (${faNumber(productsCount)})`
                          : "محصولات",
                    },
                  ]),
              {
                id: "reviews" as const,
                label:
                  (stats?.reviewsCount ?? 0) > 0
                    ? `نظرات (${faNumber(stats?.reviewsCount ?? 0)})`
                    : "نظرات",
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "flex-1 border-b-2 py-2.5 text-xs font-bold transition",
                activeTab === item.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Details tab */}
        {activeTab === "details" ? (
          <div className="divide-y divide-border px-4">
            {galleryUrls.length > 0 ? (
              <section className="py-5">
                <h3 className="text-sm font-bold">گالری تصاویر</h3>
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {galleryUrls.map((url) => {
                    const src = resolveStorageUrl(url) || url;
                    return (
                      <div
                        key={url}
                        className="relative size-28 shrink-0 overflow-hidden rounded-xl bg-muted"
                      >
                        <Image src={src} alt="" fill unoptimized className="object-cover" />
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {introVideo &&
            (introVideo.playerUrl || introVideo.hlsUrl || introVideo.mp4Url) ? (
              <section className="py-5">
                <h3 className="text-sm font-bold">ویدیوی معرفی</h3>
                <div className="relative mt-3 aspect-video overflow-hidden rounded-2xl bg-black">
                  <ListingVideoPlayer
                    video={{
                      publicId: introVideo.publicId,
                      title: introVideo.title ?? null,
                      description: null,
                      status: (introVideo.status as "ready") || "ready",
                      playerUrl: introVideo.playerUrl ?? null,
                      hlsUrl: introVideo.hlsUrl ?? null,
                      mp4Url: introVideo.mp4Url ?? null,
                      thumbnailUrl: introVideo.thumbnailUrl ?? null,
                      durationSec: introVideo.durationSec ?? null,
                      publishedAt: null,
                      viewCount: 0,
                      tags: [],
                    }}
                    layout="fill"
                  />
                </div>
              </section>
            ) : null}

            {interestTags.length > 0 ? (
              <section className="py-5">
                <h3 className="flex items-center gap-1.5 text-sm font-bold">
                  <Sprout className="size-4 text-primary" />
                  محصولات تخصصی قابل تامین
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {interestTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-primary/5 px-3 py-1 text-xs font-medium text-primary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </section>
            ) : null}

            {business.description ? (
              <section className="py-5">
                <h3 className="text-sm font-bold">درباره تأمین‌کننده</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {business.description}
                </p>
              </section>
            ) : null}

            {business.capacityNotes ? (
              <section className="flex items-start gap-3 py-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Warehouse className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold">ظرفیت تأمین</p>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    {business.capacityNotes}
                  </p>
                </div>
              </section>
            ) : null}

            {business.coverageNotes ? (
              <section className="flex items-start gap-3 py-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Truck className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold">پوشش جغرافیایی</p>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    {business.coverageNotes}
                  </p>
                </div>
              </section>
            ) : null}

            {!business.description &&
            !business.capacityNotes &&
            !business.coverageNotes &&
            interestTags.length === 0 &&
            galleryUrls.length === 0 &&
            !introVideo ? (
              <p className="py-12 text-center text-xs text-muted-foreground">
                جزئیاتی ثبت نشده است
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Equipment tab */}
        {activeTab === "equipment" ? (
          (business.equipmentOfferings?.length ?? 0) === 0 ? (
            <div className="px-4 py-12 text-center">
              <Truck className="mx-auto size-8 text-muted-foreground/40" />
              <p className="mt-2 text-xs text-muted-foreground">
                پهپاد یا کمباینی ثبت نشده
              </p>
            </div>
          ) : (
            <div className="space-y-2 px-4 py-4">
              {(business.equipmentOfferings ?? []).map((item) => {
                const cover = resolveStorageUrl(item.coverImage);
                return (
                  <Link
                    key={item.id}
                    href={`/equipment/${item.id}`}
                    className="flex gap-3 rounded-2xl border p-3 transition hover:border-primary/40"
                  >
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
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
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-primary">
                        {item.equipmentKind === "DRONE"
                          ? "پهپاد / درون"
                          : "کمباین"}
                      </p>
                      <p className="truncate text-sm font-semibold">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs font-bold text-primary">
                        {formatPrice(item.priceRate)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        ) : null}

        {/* Products tab */}
        {activeTab === "products" ? (
          products.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <Package className="mx-auto size-8 text-muted-foreground/40" />
              <p className="mt-2 text-xs text-muted-foreground">
                هنوز محصولی ثبت نشده
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-5 px-4 py-4">
              {products.map((product) => {
                const cover = resolveStorageUrl(product.coverImage);
                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    className="group transition active:scale-[0.98]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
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
                          <Package className="size-6" />
                        </div>
                      )}
                    </div>
                    <div className="mt-2 px-0.5">
                      <p className="truncate text-xs font-semibold">
                        {product.title || "بدون عنوان"}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-bold text-primary">
                        {formatPrice(product.price)}
                      </p>
                      {product.cityName ? (
                        <p className="mt-0.5 flex items-center gap-0.5 text-[10px] text-muted-foreground">
                          <MapPin className="size-2.5" />
                          {product.cityName}
                        </p>
                      ) : null}
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        ) : null}

        {/* Reviews tab */}
        {activeTab === "reviews" ? (
          recentReviews.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <Star className="mx-auto size-8 text-muted-foreground/40" />
              <p className="mt-2 text-xs text-muted-foreground">
                هنوز نظری ثبت نشده
              </p>
            </div>
          ) : (
            <div className="px-4">
              {stats?.averageScore != null ? (
                <div className="flex items-center justify-between border-b border-border py-4">
                  <div>
                    <p className="text-2xl font-bold">
                      {formatScore(stats.averageScore)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      از {faNumber(stats.reviewsCount)} نظر خریداران
                    </p>
                  </div>
                  <StarRow score={stats.averageScore} size="size-4" />
                </div>
              ) : null}
              <div className="divide-y divide-border">
                {recentReviews.map((review) => (
                  <div key={review.id} className="py-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-bold">
                        {profileDisplayName(review.user)}
                      </p>
                      {review.score != null && review.score > 0 ? (
                        <StarRow score={review.score} size="size-3" />
                      ) : null}
                    </div>
                    <p className="mt-2 text-xs leading-6 text-muted-foreground">
                      {review.body}
                    </p>
                    {review.productTitle && review.productId != null ? (
                      <Link
                        href={`/products/${review.productId}`}
                        className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-primary"
                      >
                        <Package className="size-3" />
                        {review.productTitle}
                      </Link>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          )
        ) : null}
      </main>

      {!isOwnBusiness ? (
        <footer className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-md gap-2">
            {contactPhone ? (
              <Button asChild variant="outline" className="shrink-0">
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
            <Button className="flex-1" onClick={() => setRequestOpen(true)}>
              {isEquipmentBusiness ? (
                <>درخواست مستقیم از این ارائه‌دهنده</>
              ) : (
                <>
                  <ShoppingCart className="size-4" />
                  درخواست مستقیم از این تأمین‌کننده
                </>
              )}
            </Button>
          </div>
        </footer>
      ) : (
        <footer className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto max-w-md">
            <Button asChild variant="outline" className="w-full">
              <Link href={`/profile/business/${business.id}`}>
                مدیریت این کسب‌وکار
              </Link>
            </Button>
          </div>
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
            defaultTitle={`درخواست از ${displayName}`}
          />
        ) : (
          <BusinessRequestSheet
            open={requestOpen}
            onOpenChange={setRequestOpen}
            businessId={business.id}
            businessName={displayName}
            visibility="DIRECT"
          />
        )
      ) : null}
    </div>
  );
};
