"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  HelpCircle,
  MapPin,
  Scale,
  Share2,
  Star,
  Store,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Image } from "@/components/app-image";
import {
  buildBusinessManageHref,
  buildBusinessPublicHref,
  buildSupplierListingDetailHref,
  BUSINESS_KIND_SHORT_LABELS,
  supplierListingReviewsResource,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { useSupplierListingDetail } from "@/features/supplier-listings/api/use-supplier-listing-detail.api";
import { SupplierListingGallery } from "@/features/supplier-listings/components/supplier-listing-gallery.view";
import {
  buildSupplierListingPriceLabel,
  buildSupplierListingSpecLine,
  buildSupplierListingTiles,
  parseSupplierListingSpecLine,
} from "@/features/supplier-listings/utils/supplier-listing-detail.utils";
import {
  buildDirectSupplyRequestHref,
  normalizeSupplierCatalogProductToCardItem,
} from "@/features/businesses/utils/business-product-card.utils";
import { ListingDetailShimmer } from "@/features/listing-detail/components/listing-detail-shimmer.view";
import { PriceInquirySheet } from "@/features/marketplace/price-inquiry-sheet.view";
import { supplyRequestCopy } from "@/features/marketplace/components/supply-request-form.shared";
import { SupplierListingReviews } from "@/features/supplier-listings/components/supplier-listing-reviews.view";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";

/** Light gray gap used between content blocks, as in commerce apps. */
const Divider = () => <div className="h-2 w-full bg-muted/50" aria-hidden />;

const formatListingScore = (score: number) =>
  score.toLocaleString("fa-IR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

export type SupplierListingDetailViewProps = {
  slug: string;
  listingId: number;
  kind: BusinessKind;
};

export const SupplierListingDetailView = ({
  slug,
  listingId,
  kind,
}: SupplierListingDetailViewProps) => {
  const businessHref = buildBusinessPublicHref(slug, kind);
  const detailPath = buildSupplierListingDetailHref(slug, listingId, kind);
  const goBack = useNavigateBack(businessHref);
  const {
    data: listing,
    isLoading,
    isError,
  } = useSupplierListingDetail(kind, listingId, slug);
  const { data: profile } = useProfile();
  const reviewsResource = supplierListingReviewsResource(kind);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const isOwnListing =
    Boolean(profile?.id) &&
    listing != null &&
    listing.business.ownerUserId === profile.id;

  const cardItem = useMemo(() => {
    if (!listing) return null;
    return normalizeSupplierCatalogProductToCardItem(
      {
        id: listing.id,
        businessId: listing.businessId,
        kind: "SUPPLIER_CATALOG",
        title: listing.title,
        description: listing.description,
        unit: listing.unit,
        priceUnit: listing.priceUnit,
        basePrice: listing.basePrice,
        minOrderQty: listing.minOrderQty,
        minOrderUnit: listing.minOrderUnit,
        capacityAmount: listing.capacityAmount,
        capacityUnit: listing.capacityUnit,
        capacityPeriod: listing.capacityPeriod,
        coverImage: listing.coverImage,
        averageScore: listing.averageScore,
        variety: listing.variety,
        grade: listing.grade,
        originRegion: listing.originRegion,
        activityCategory: listing.activityCategory,
        brand: listing.brand,
        packSize: listing.packSize,
        originType: listing.originType,
        itemCondition: listing.itemCondition,
        specs: listing.specs,
      },
      {
        cityName: listing.business.cityName,
        provinceName: listing.business.provinceName,
      },
    );
  }, [listing]);

  const specLine = listing ? buildSupplierListingSpecLine(listing) : "";
  const parsedSpecs = useMemo(
    () => parseSupplierListingSpecLine(specLine),
    [specLine],
  );
  const tiles = listing ? buildSupplierListingTiles(listing) : [];
  const priceLabel = listing ? buildSupplierListingPriceLabel(listing) : null;
  const copy = supplyRequestCopy(kind);

  const minOrderValue =
    tiles.find((tile) => tile.id === "minOrder")?.value ?? null;

  const specEntries = useMemo(
    () => [
      ...tiles
        .filter((tile) => tile.id !== "minOrder")
        .map((tile) => ({ label: tile.label, value: String(tile.value) })),
      ...parsedSpecs,
    ],
    [tiles, parsedSpecs],
  );

  const locationLabel = useMemo(() => {
    if (!listing) return null;
    const parts = [
      listing.business.cityName,
      listing.business.provinceName,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join("، ") : null;
  }, [listing]);

  const handleShare = async () => {
    const url = window.location.href.split("?")[0];
    try {
      if (navigator.share) {
        await navigator.share({ title: listing?.title ?? "", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("لینک کپی شد");
    } catch {
      // dismissed by user
    }
  };

  if (isLoading) {
    return <ListingDetailShimmer similarSectionTitle="" />;
  }

  if (isError || !listing || !cardItem) {
    return (
      <div
        className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center"
        dir="rtl"
      >
        <p className="text-base font-bold text-foreground">آیتم یافت نشد</p>
        <p className="text-sm text-muted-foreground">
          ممکن است حذف شده یا دیگر در دسترس نباشد.
        </p>
        <Button asChild variant="outline" className="rounded-xl">
          <Link href={businessHref}>بازگشت به پروفایل تأمین‌کننده</Link>
        </Button>
      </div>
    );
  }

  const businessLogo =
    resolveStorageUrl(listing.business.logoUrl) ?? listing.business.logoUrl;
  const stackLabel = `${BUSINESS_KIND_SHORT_LABELS[kind]} کشاورزی`;

  return (
    <div
      className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-background pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] select-none"
      dir="rtl"
    >
      <MobileFixedPageHeader
        onBack={goBack}
        right={
          <button
            type="button"
            onClick={() => void handleShare()}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="اشتراک‌گذاری"
          >
            <Share2 className="size-5" />
          </button>
        }
      />

      <div className={MOBILE_FIXED_HEADER_PT}>
        <SupplierListingGallery listing={listing} />
      </div>

      <section className="px-4 pb-4 pt-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-primary/10 px-2 py-1 text-[10.5px] font-bold text-primary">
            {stackLabel}
          </span>
          {locationLabel ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-muted/70 px-2 py-1 text-[10.5px] font-medium text-muted-foreground">
              <MapPin className="size-3" />
              {locationLabel}
            </span>
          ) : null}
        </div>

        <h1 className="mt-3 break-words text-[18px] font-bold leading-8 text-foreground">
          {listing.title}
        </h1>

        {listing.averageScore != null && listing.averageScore > 0 ? (
          <div className="mt-2 inline-flex items-center gap-1 text-[13px] text-muted-foreground">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            <span className="font-bold tabular-nums text-foreground">
              {formatListingScore(listing.averageScore)}
            </span>
            <span className="text-[11px]">از ۵</span>
          </div>
        ) : null}
      </section>

      <Divider />

      <section className="px-4 py-4">
        <div className="overflow-hidden rounded-2xl border border-border/60 bg-background shadow-[0_1px_2px_rgba(16,40,26,0.04)]">
          <div className="relative bg-gradient-to-bl from-primary/[0.07] via-primary/[0.03] to-transparent px-4 pb-4 pt-4">
            <span
              className="absolute inset-y-4 right-0 w-[3px] rounded-l-full bg-primary"
              aria-hidden
            />

            <div className="flex items-start justify-between gap-3">
              <p className="text-[11px] font-medium text-muted-foreground">
                {priceLabel ? "قیمت پایه" : "قیمت"}
              </p>

              {!priceLabel ? (
                <span className="shrink-0 rounded-md bg-secondary/15 px-2 py-0.5 text-[10px] font-bold text-secondary-foreground">
                  استعلامی
                </span>
              ) : null}
            </div>

            <p
              className="mt-2 break-words text-[25px] font-black leading-9 text-primary tabular-nums"
              dir="rtl"
            >
              {priceLabel ?? "توافقی"}
            </p>

            <p className="mt-2 text-[10.5px] leading-5 text-muted-foreground">
              {priceLabel
                ? "قیمت نهایی بسته به حجم سفارش و شرایط تحویل تعیین می‌شود."
                : isOwnListing
                  ? "برای این آگهی قیمت پایه ثبت نشده است."
                  : "برای دریافت قیمت روز، از عرضه‌کننده استعلام بگیرید."}
            </p>
          </div>

          {minOrderValue ? (
            <div className="flex items-center justify-between gap-3 border-t border-border/50 px-4 py-3">
              <span className="inline-flex items-center gap-2 text-[11.5px] text-muted-foreground">
                <Scale className="size-3.5 shrink-0 text-primary/60" />
                حداقل سفارش
              </span>
              <span className="text-[12.5px] font-bold text-foreground">
                {minOrderValue}
              </span>
            </div>
          ) : null}

          {!isOwnListing ? (
            <button
              type="button"
              onClick={() => setInquiryOpen(true)}
              className="group flex w-full items-center gap-3 border-t border-border/50 bg-muted/25 px-4 py-3.5 text-right transition active:bg-muted/60"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <HelpCircle className="size-[1.2rem]" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[12.5px] font-bold text-foreground">
                  استعلام قیمت و موجودی
                </span>
                <span className="mt-1 block text-[10.5px] leading-4 text-muted-foreground">
                  پرسش مستقیم از عرضه‌کننده، بدون ثبت سفارش
                </span>
              </span>

              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-background text-primary ring-1 ring-border/60 transition group-active:bg-primary group-active:text-primary-foreground">
                <ChevronLeft className="size-3.5" />
              </span>
            </button>
          ) : null}
        </div>
      </section>

      <Divider />

      <section className="px-4 py-4">
        <Link
          href={businessHref}
          className="flex items-center gap-3 rounded-2xl border border-border/60 p-3 transition active:bg-muted/40"
        >
          <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
            {businessLogo ? (
              <Image
                src={businessLogo}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center text-muted-foreground">
                <Store className="size-5" />
              </span>
            )}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] text-muted-foreground">
              عرضه‌کننده
            </span>
            <span className="mt-0.5 block truncate text-[13.5px] font-bold text-foreground">
              {listing.business.name}
            </span>
            <span className="mt-1 block text-[11px] font-medium text-primary">
              مشاهده پروفایل و سایر محصولات
            </span>
          </span>

          <ChevronLeft className="size-4 shrink-0 text-muted-foreground" />
        </Link>
      </section>

      {specEntries.length > 0 ? (
        <>
          <Divider />
          <section className="px-4 py-4">
            <h2 className="mb-1 text-[13.5px] font-bold text-foreground">
              مشخصات
            </h2>
            <dl>
              {specEntries.map((entry) => (
                <div
                  key={`${entry.label}-${entry.value}`}
                  className="flex items-center justify-between gap-4 border-b border-border/40 py-3 last:border-0"
                >
                  <dt className="shrink-0 text-[12px] text-muted-foreground">
                    {entry.label}
                  </dt>
                  <dd className="max-w-[62%] break-words text-left text-[12.5px] font-bold text-foreground">
                    {entry.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      ) : null}

      {listing.description?.trim() ? (
        <>
          <Divider />
          <section className="px-4 py-4">
            <h2 className="mb-2 text-[13.5px] font-bold text-foreground">
              توضیحات
            </h2>
            <p className="whitespace-pre-line text-justify text-[13px] leading-8 text-muted-foreground">
              {listing.description.trim()}
            </p>
          </section>
        </>
      ) : null}

      <Divider />

      <SupplierListingReviews
        listingId={listing.id}
        reviewsResource={reviewsResource}
        detailPath={detailPath}
      />

      <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-border/50 bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {isOwnListing ? (
          <Button asChild className="h-12 w-full rounded-xl text-[14px] font-bold">
            <Link href={buildBusinessManageHref(listing.business.id, kind, "catalog")}>
              مدیریت در پنل کسب‌وکار
            </Link>
          </Button>
        ) : (
          <Button
            className="h-12 w-full rounded-xl text-[14px] font-bold"
            onClick={() =>
              navigateToProtectedRoute(
                buildDirectSupplyRequestHref(slug, cardItem, kind),
              )
            }
          >
            {copy.bannerCta}
          </Button>
        )}
      </footer>

      {!isOwnListing ? (
        <PriceInquirySheet
          open={inquiryOpen}
          onOpenChange={setInquiryOpen}
          product={cardItem}
          businessSlug={slug}
          businessName={listing.business.name}
          businessId={listing.business.id}
          stack={kind}
        />
      ) : null}
    </div>
  );
};
