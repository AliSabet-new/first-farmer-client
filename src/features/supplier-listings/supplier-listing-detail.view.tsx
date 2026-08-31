"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MapPin, Scale, Share2, Store } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/app-image";
import {
  buildBusinessPublicHref,
  buildSupplierListingDetailHref,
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
import { ProductDetailReviews } from "@/features/products/components/product-detail/product-detail-reviews.view";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";

/** Light gray gap used between content blocks, as in commerce apps. */
const Divider = () => <div className="h-2 w-full bg-muted/50" aria-hidden />;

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
  const { data: listing, isLoading, isError } = useSupplierListingDetail(kind, listingId, slug);
  const reviewsResource = supplierListingReviewsResource(kind);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const cardItem = useMemo(() => {
    if (!listing) return null;
    return normalizeSupplierCatalogProductToCardItem(
      {
        id: listing.id,
        businessId: listing.businessId,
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
  const parsedSpecs = useMemo(() => parseSupplierListingSpecLine(specLine), [specLine]);
  const tiles = listing ? buildSupplierListingTiles(listing) : [];
  const priceLabel = listing ? buildSupplierListingPriceLabel(listing) : null;
  const copy = supplyRequestCopy(kind);

  const minOrderValue = tiles.find((tile) => tile.id === "minOrder")?.value ?? null;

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
    const parts = [listing.business.cityName, listing.business.provinceName].filter(Boolean);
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

  const businessLogo = resolveStorageUrl(listing.business.logoUrl) ?? listing.business.logoUrl;
  const stackLabel = kind === "INPUTS" ? "نهاده کشاورزی" : "محصول کشاورزی";

  return (
    <div
      className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-background pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] select-none"
      dir="rtl"
    >
      <header className="fixed inset-x-0 top-0 z-50 mx-auto w-full max-w-md border-b border-border/50 bg-background p-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            className="rounded-full p-1 transition active:bg-muted/60"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-6" />
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="rounded-full p-2 transition active:bg-muted/60"
            aria-label="اشتراک‌گذاری"
          >
            <Share2 className="size-[1.15rem]" />
          </button>
        </div>
      </header>

      <div className="pt-[calc(3rem+env(safe-area-inset-top,0px))]">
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
      </section>

      <Divider />

      <section className="px-4 py-4">
        <div className="rounded-2xl border border-primary/15 bg-primary/[0.04] p-4">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                {priceLabel ? "قیمت پایه" : "قیمت"}
              </p>
              <p className="mt-1.5 break-words text-[23px] font-black leading-9 text-primary">
                {priceLabel ?? "توافقی"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setInquiryOpen(true)}
              className="shrink-0 rounded-full border border-primary/25 bg-background px-3.5 py-2 text-[11.5px] font-bold text-primary transition active:scale-95"
            >
              استعلام قیمت
            </button>
          </div>

          {minOrderValue ? (
            <div className="mt-3.5 flex items-center gap-2 border-t border-primary/12 pt-3 text-[11.5px]">
              <Scale className="size-3.5 shrink-0 text-primary/70" />
              <span className="text-muted-foreground">حداقل سفارش:</span>
              <span className="font-bold text-foreground">{minOrderValue}</span>
            </div>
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
              <Image src={businessLogo} alt="" fill unoptimized className="object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center text-muted-foreground">
                <Store className="size-5" />
              </span>
            )}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] text-muted-foreground">عرضه‌کننده</span>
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
            <h2 className="mb-1 text-[13.5px] font-bold text-foreground">مشخصات</h2>
            <dl>
              {specEntries.map((entry) => (
                <div
                  key={`${entry.label}-${entry.value}`}
                  className="flex items-center justify-between gap-4 border-b border-border/40 py-3 last:border-0"
                >
                  <dt className="shrink-0 text-[12px] text-muted-foreground">{entry.label}</dt>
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
            <h2 className="mb-2 text-[13.5px] font-bold text-foreground">توضیحات</h2>
            <p className="whitespace-pre-line text-justify text-[13px] leading-8 text-muted-foreground">
              {listing.description.trim()}
            </p>
          </section>
        </>
      ) : null}

      <Divider />

      <section className="px-3 pb-2">
        <ProductDetailReviews
          productId={listing.id}
          reviewsResource={reviewsResource}
          detailPath={detailPath}
        />
      </section>

      <footer className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-border/50 bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button
          className="h-12 w-full rounded-xl text-[14px] font-bold"
          onClick={() =>
            navigateToProtectedRoute(buildDirectSupplyRequestHref(slug, cardItem, kind))
          }
        >
          {copy.bannerCta}
        </Button>
      </footer>

      <PriceInquirySheet
        open={inquiryOpen}
        onOpenChange={setInquiryOpen}
        product={cardItem}
        businessSlug={slug}
        businessName={listing.business.name}
        businessId={listing.business.id}
        stack={kind}
      />
    </div>
  );
};
