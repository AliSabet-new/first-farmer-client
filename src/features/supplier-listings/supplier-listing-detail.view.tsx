"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BadgeCheck,
  CheckSquare,
  FileText,
  MessageCircle,
  Share2,
  Store,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Image } from "@/components/app-image";
import { supplierListingBuyHref } from "@/features/businesses/api/listing-owner-path";
import {
  buildBusinessManageHref,
  buildBusinessPublicHref,
  buildSupplierListingDetailHref,
  BUSINESS_KIND_SUBTITLES,
  businessKindCatalogSingularLabel,
  supplierListingReviewsResource,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { useSupplierListingDetail } from "@/features/supplier-listings/api/use-supplier-listing-detail.api";
import { SupplierListingGallery } from "@/features/supplier-listings/components/supplier-listing-gallery.view";
import {
  buildSupplierListingOriginBadge,
  buildSupplierListingPriceLabel,
  buildSupplierListingSpecRows,
  buildSupplierListingSubtitle,
  buildSupplierListingTiles,
} from "@/features/supplier-listings/utils/supplier-listing-detail.utils";
import { normalizeSupplierCatalogProductToCardItem } from "@/features/businesses/utils/business-product-card.utils";
import {
  formatSupplierBasePriceValue,
  formatSupplierMinOrderValue,
  PRICE_UNIT_LABELS,
  resolveSupplierListingAvailability,
  SUPPLIER_LISTING_AVAILABILITY_LABELS,
  type SupplierListingAvailabilityStatus,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { ListingDetailShimmer } from "@/features/listing-detail/components/listing-detail-shimmer.view";
import { PriceInquirySheet } from "@/features/marketplace/price-inquiry-sheet.view";
import { SupplierListingReviews } from "@/features/supplier-listings/components/supplier-listing-reviews.view";
import { useStartConversation } from "@/features/chat/api/use-chat-actions.api";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";
import type { PriceUnit } from "@/features/businesses/types";

const CARD =
  "rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_2px_14px_-2px_rgba(0,0,0,0.04)]";

const availabilityTone = (status: SupplierListingAvailabilityStatus) => {
  if (status === "INQUIRY") {
    return {
      badge: "bg-amber-50 text-amber-800 border-amber-200/70",
      dot: "bg-amber-500",
    };
  }
  if (status === "LIMITED") {
    return {
      badge: "bg-orange-50 text-orange-800 border-orange-200/70",
      dot: "bg-orange-500",
    };
  }
  return {
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200/70",
    dot: "bg-emerald-500",
  };
};

const detailHeaderTitle = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "جزئیات نهاده";
  if (kind === "EQUIPMENT") return "جزئیات تجهیزات";
  return "جزئیات محصول";
};

const descriptionSectionTitle = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "توضیحات و مشخصات نهاده";
  if (kind === "EQUIPMENT") return "توضیحات و مشخصات تجهیزات";
  return "توضیحات و مشخصات محصول";
};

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
  const router = useRouter();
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
  const { startDirect } = useStartConversation();
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const isOwnListing =
    Boolean(profile?.id) &&
    listing != null &&
    listing.business.ownerUserId === profile?.id;

  const cardItem = useMemo(() => {
    if (!listing) return null;
    return normalizeSupplierCatalogProductToCardItem({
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
      availabilityStatus: listing.availabilityStatus,
      specs: listing.specs,
    });
  }, [listing]);

  const tiles = listing ? buildSupplierListingTiles(listing) : [];
  const parsedSpecs = useMemo(
    () => (listing ? buildSupplierListingSpecRows(listing) : []),
    [listing],
  );
  const priceLabel = listing ? buildSupplierListingPriceLabel(listing) : null;
  const minOrderValue = listing
    ? formatSupplierMinOrderValue(
        listing.minOrderQty,
        listing.minOrderUnit ?? listing.unit,
      )
    : null;

  const commerceRows = useMemo(() => {
    if (!listing) return [] as Array<{ label: string; value: string; accent?: boolean }>;
    const rows: Array<{ label: string; value: string; accent?: boolean }> = [];
    const basePriceValue = formatSupplierBasePriceValue(listing.basePrice);
    if (listing.hasBuyLink) {
      if (basePriceValue) {
        rows.push({ label: "قیمت", value: basePriceValue });
      }
    } else if (basePriceValue) {
      rows.push({ label: "قیمت پایه", value: basePriceValue });
    } else {
      rows.push({ label: "قیمت پایه", value: "با درخواست / استعلام" });
    }
    if (!listing.hasBuyLink && minOrderValue) {
      rows.push({ label: "حداقل سفارش", value: minOrderValue });
    }
    for (const tile of tiles) {
      if (tile.id === "minOrder") continue;
      if (listing.hasBuyLink && tile.id === "capacity") continue;
      rows.push({
        label: tile.label,
        value: String(tile.value),
        accent: tile.id === "capacity",
      });
    }
    if (listing.packSize?.trim()) {
      rows.push({ label: "نوع بسته‌بندی", value: listing.packSize.trim() });
    } else if (listing.packagingNotes?.trim()) {
      rows.push({ label: "نوع بسته‌بندی", value: listing.packagingNotes.trim() });
    }
    return rows;
  }, [listing, minOrderValue, tiles]);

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
      // dismissed
    }
  };

  const openChat = () => {
    if (!listing) return;
    if (!profile?.id) {
      router.push(`/auth/signin?backlink=${encodeURIComponent(detailPath)}`);
      return;
    }
    startDirect.mutate(
      { targetUserId: listing.business.ownerUserId },
      {
        onSuccess: (detail) => {
          router.push(`/chats/${detail.publicId}`);
        },
      },
    );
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
  const availability = resolveSupplierListingAvailability(
    listing.availabilityStatus,
    {
      priceOnRequest: listing.priceOnRequest,
      hasBasePrice: Boolean(priceLabel),
    },
  );
  const availabilityLabel = SUPPLIER_LISTING_AVAILABILITY_LABELS[availability];
  const tone = availabilityTone(availability);
  const originBadge = buildSupplierListingOriginBadge(listing);
  const subtitle =
    buildSupplierListingSubtitle(listing) ||
    `${businessKindCatalogSingularLabel(kind)} تخصصی`;
  const priceUnit = String(listing.priceUnit ?? listing.unit ?? "")
    .toUpperCase() as PriceUnit;
  const unitLabel = PRICE_UNIT_LABELS[priceUnit] ?? null;
  const priceNumber =
    listing.basePrice != null && listing.basePrice !== ""
      ? Number(listing.basePrice)
      : NaN;
  const hasNumericPrice = Number.isFinite(priceNumber) && priceNumber > 0;
  const locationLine = [listing.business.provinceName, listing.business.cityName]
    .filter(Boolean)
    .join("، ");
  const isVerifiedSupplier = (listing.business.trustLevel ?? 1) >= 2;
  const hasDescription = Boolean(listing.description?.trim());
  const hasDetailSpecs = parsedSpecs.length > 0;

  return (
    <div
      className="mx-auto flex min-h-screen max-w-md flex-col bg-[#F8FAFC] pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] text-slate-800 antialiased selection:bg-emerald-100 selection:text-emerald-900"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={detailHeaderTitle(kind)}
        onBack={goBack}
        centerTitle
        borderClassName="border-slate-100"
        className="bg-white/95 shadow-xs"
        right={
          <button
            type="button"
            onClick={() => void handleShare()}
            className="flex size-10 items-center justify-center rounded-xl border border-slate-200/60 bg-slate-50 text-slate-600 transition hover:text-emerald-600 active:scale-95"
            aria-label="اشتراک‌گذاری"
          >
            <Share2 className="size-5 stroke-[1.8]" />
          </button>
        }
      />

      <main className={cn(MOBILE_FIXED_HEADER_PT, "space-y-4 px-4 pt-3.5")}>
        <section className="flex flex-col items-center rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_2px_14px_-2px_rgba(0,0,0,0.04)]">
          <div className="relative w-full overflow-hidden rounded-xl bg-slate-50">
            <SupplierListingGallery listing={listing} variant="contained" />
          </div>
        </section>

        <section className={cn(CARD, "space-y-3.5")}>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
                tone.badge,
              )}
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  tone.dot,
                  availability === "READY" && "animate-pulse",
                )}
                aria-hidden
              />
              {availabilityLabel}
            </span>
            {originBadge ? (
              <span className="inline-flex items-center rounded-full border border-slate-200/80 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                {originBadge}
              </span>
            ) : null}
          </div>

          <div>
            <h1 className="text-xl font-black leading-snug text-slate-900">
              {listing.title}
            </h1>
            <p className="mt-1 text-xs font-normal text-slate-400">{subtitle}</p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-gradient-to-br from-emerald-50/70 via-slate-50/50 to-white p-3.5">
            <div>
              <span className="block text-[11px] font-medium text-slate-500">
                {listing.hasBuyLink ? "قیمت" : "قیمت پایه هر واحد"}
              </span>
              {hasNumericPrice ? (
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="text-2xl font-black tracking-tight text-emerald-700 tabular-nums">
                    {formatCurrency(priceNumber)}
                  </span>
                  <span className="text-xs font-semibold text-slate-600">
                    تومان{unitLabel ? ` / ${unitLabel}` : ""}
                  </span>
                </div>
              ) : (
                <p className="mt-0.5 text-lg font-black text-emerald-700">
                  {listing.hasBuyLink ? "قیمت در فروشگاه" : "با درخواست"}
                </p>
              )}
            </div>
            {!listing.hasBuyLink && minOrderValue ? (
              <div className="rounded-lg border border-slate-100 bg-white px-3 py-1.5 text-left shadow-xs">
                <span className="block text-[11px] font-medium text-slate-400">
                  حداقل سفارش
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {minOrderValue}
                </span>
              </div>
            ) : null}
          </div>
        </section>

        {commerceRows.length > 0 ? (
        <section className={CARD}>
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <FileText className="size-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">
              اطلاعات و شرایط عرضه
            </h2>
          </div>
          <dl className="divide-y divide-slate-100/90 text-xs">
            {commerceRows.map((row) => (
              <div
                key={`${row.label}-${row.value}`}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <dt className="font-medium text-slate-500">{row.label}</dt>
                <dd
                  className={cn(
                    "max-w-[65%] text-left font-semibold",
                    row.accent ? "text-emerald-700" : "text-slate-800",
                  )}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        ) : null}

        {hasDescription || hasDetailSpecs ? (
          <section className={cn(CARD, "space-y-3.5")}>
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Store className="size-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">
                {descriptionSectionTitle(kind)}
              </h2>
            </div>

            {hasDescription ? (
              <p className="text-justify text-xs leading-relaxed text-slate-600 whitespace-pre-line">
                {listing.description!.trim()}
              </p>
            ) : null}

            {hasDetailSpecs ? (
              <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
                {parsedSpecs.map((row, index) => (
                  <div
                    key={`detail-${row.label}-${row.value}`}
                    className={cn(
                      "flex items-center justify-between gap-3 py-1",
                      index < parsedSpecs.length - 1 &&
                        "border-b border-slate-200/60",
                    )}
                  >
                    <span className="flex items-center gap-1.5 font-medium text-slate-500">
                      <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" />
                      {row.label}
                    </span>
                    <span className="max-w-[60%] text-left font-semibold text-slate-800">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        <SupplierListingReviews
          listingId={listing.id}
          reviewsResource={reviewsResource}
          detailPath={detailPath}
          variant="card"
        />

        <section className={CARD}>
          <div className="flex items-center justify-between pb-3">
            <span className="text-xs font-semibold text-slate-400">
              تأمین‌کننده این {businessKindCatalogSingularLabel(kind)}
            </span>
            {isVerifiedSupplier ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                <BadgeCheck className="size-3.5" />
                عضو معتبر سامانه
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-emerald-600 text-2xl font-black text-white shadow-sm">
              {businessLogo ? (
                <Image
                  src={businessLogo}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center">
                  {listing.business.name.trim().charAt(0) || "ا"}
                </span>
              )}
              {isVerifiedSupplier ? (
                <div className="absolute -bottom-1 -left-1 flex size-5 items-center justify-center rounded-full bg-white shadow-xs">
                  <BadgeCheck className="size-3.5 text-emerald-600" />
                </div>
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-bold text-slate-900">
                {listing.business.name}
              </h3>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {listing.hasBuyLink ? "فروشگاه آنلاین" : BUSINESS_KIND_SUBTITLES[kind]}
              </p>
              {locationLine ? (
                <p className="mt-1 text-[11px] text-slate-400">{locationLine}</p>
              ) : null}
            </div>
          </div>
          <Link
            href={businessHref}
            className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200/70 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            مشاهده ویترین کامل و محصولات تأمین‌کننده
          </Link>
        </section>

        <section className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-50 p-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-500 shadow-xs">
            <AlertTriangle className="size-5 stroke-[1.9]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">
              شفاف‌سازی و سلب مسئولیت معامله
            </h4>
            <p className="mt-0.5 text-justify text-[11px] leading-4 text-slate-500">
              {listing.hasBuyLink
                ? "فروشنده این فروشگاه است و خرید در سایت خودش انجام می‌شود."
                : "مسئولیت اصالت کالا، قیمت‌گذاری و شرایط تحویل مستقیماً بر عهده فروشنده/تأمین‌کننده بوده و «اول کشاورز» بستر معرفی و ثبت استعلام می‌باشد."}
            </p>
          </div>
        </section>
      </main>

      <aside className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/80 bg-white/95 px-4 py-3 shadow-[0_-4px_20px_-2px_rgba(0,0,0,0.06)] backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center gap-2.5">
          {isOwnListing ? (
            <Button
              asChild
              className="h-12 flex-1 rounded-xl bg-emerald-600 text-sm font-bold hover:bg-emerald-700"
            >
              <Link
                href={buildBusinessManageHref(
                  listing.business.id,
                  kind,
                  "catalog",
                )}
              >
                مدیریت در پنل کسب‌وکار
              </Link>
            </Button>
          ) : listing.hasBuyLink ? (
            <a
              href={supplierListingBuyHref(kind, listing.id)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition active:scale-[0.98] hover:bg-emerald-700"
            >
              <span className="truncate">
                خرید از {listing.business.name.trim() || "فروشگاه"}
              </span>
            </a>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setInquiryOpen(true)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition active:scale-[0.98] hover:bg-emerald-700"
              >
                <CheckSquare className="size-5 stroke-[2]" />
                استعلام قیمت و موجودی
              </button>
              <button
                type="button"
                onClick={openChat}
                disabled={startDirect.isPending}
                aria-label="پیام به تأمین‌کننده"
                className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100 active:scale-95 disabled:opacity-60"
              >
                <MessageCircle className="size-6 stroke-[1.9]" />
              </button>
            </>
          )}
        </div>
      </aside>

      {!isOwnListing && !listing.hasBuyLink ? (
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
