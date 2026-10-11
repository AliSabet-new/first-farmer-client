"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Phone } from "lucide-react";

import { BottomNavigationPlus } from "@/components/bottom-navigation-plus";
import { ListingOwnerCard } from "@/features/follows/components/listing-owner-card.view";
import { NO_ADS_IMAGE } from "@/features/ads/api/listing-media.utils";
import { useAdDetail } from "@/features/ads/api/use-ad-detail.api";
import { AdDetailInfo } from "@/features/ads/components/ad-detail/ad-detail-info.view";
import { ListingDetailSimilarSection } from "@/features/listing-detail/components/listing-detail-similar-section.view";
import { ProductDetailContactBar } from "@/features/products/components/product-detail/product-detail-contact-bar.view";
import { ProductDetailDescription } from "@/features/products/components/product-detail/product-detail-description.view";
import { ProductDetailGallery } from "@/features/products/components/product-detail/product-detail-gallery.view";
import { ProductDetailHeader } from "@/features/products/components/product-detail/product-detail-header.view";
import { ProductDetailReviews } from "@/features/products/components/product-detail/product-detail-reviews.view";
import { ListingDetailShimmer } from "@/features/listing-detail/components/listing-detail-shimmer.view";
import { ProductDetailUserLinks } from "@/features/products/components/product-detail/product-detail-user-links.view";
import { ListingReportDrawer } from "@/features/reports/components/listing-report-drawer.view";
import { useListingReportDrawer } from "@/features/reports/hooks/use-listing-report-drawer";
import { useFloatNav } from "@/store/use-float-nav";

const ProductDetailMap = dynamic(
  () =>
    import("@/features/products/components/product-detail/product-detail-map.view").then(
      (mod) => mod.ProductDetailMap,
    ),
  {
    ssr: false,
    loading: () => <div className="mx-3 mt-4 h-[150px] animate-pulse rounded-xl bg-slate-100" />,
  },
);

type AdDetailViewProps = {
  adId: number;
};

export const AdDetailView = ({ adId }: AdDetailViewProps) => {
  const { ad, isLoading, isError } = useAdDetail(adId);
  const [contactDrawerOpen, setContactDrawerOpen] = useState(false);
  const setFloatNavVisible = useFloatNav((state) => state.setIsVisible);
  const detailPath = `/ads/${adId}`;

  const report = useListingReportDrawer({
    entityType: "CLASSIFIED",
    entityId: adId,
    detailPath,
  });

  useEffect(() => {
    setFloatNavVisible(!report.isOpen);
    return () => setFloatNavVisible(true);
  }, [report.isOpen, setFloatNavVisible]);

  if (isLoading) {
    return <ListingDetailShimmer similarSectionTitle="آگهی‌های مشابه" />;
  }

  if (isError || !ad) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-base font-bold text-gray-900">آگهی یافت نشد</p>
        <p className="text-sm text-gray-500">ممکن است حذف شده یا منقضی شده باشد.</p>
        <Link
          href="/ads"
          className="rounded-xl bg-newreezGreen px-5 py-2.5 text-sm font-semibold text-white"
        >
          بازگشت به لیست آگهی‌ها
        </Link>
      </div>
    );
  }

  const hasMapCoords = ad.latitude !== null && ad.longitude !== null;

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-white pb-28 select-none">
      <ProductDetailHeader
        title={ad.title}
        save={{
          entityType: "CLASSIFIED",
          entityId: ad.id,
          detailPath,
        }}
      />
      <ProductDetailGallery product={ad} placeholderImage={NO_ADS_IMAGE} />
      <AdDetailInfo ad={ad} />
      <ProductDetailDescription product={ad} />
      {ad.owner ? (
        <ListingOwnerCard
          owner={ad.owner}
          backlink={detailPath}
          label="آگهی‌دهنده"
          business={ad.sellerBusiness}
          profileLink
        />
      ) : null}
      {hasMapCoords ? (
        <ProductDetailMap latitude={ad.latitude!} longitude={ad.longitude!} listingKind="ad" />
      ) : null}
      <ProductDetailUserLinks onReport={report.open} />
      <ProductDetailReviews
        productId={ad.id}
        reviewsResource="classified-listings"
        detailPath={detailPath}
      />
      <ListingDetailSimilarSection listingId={ad.id} showProducts={false} />
      <ProductDetailContactBar
        product={ad}
        contextType="CLASSIFIED"
        drawerOpen={contactDrawerOpen}
        onDrawerOpenChange={setContactDrawerOpen}
        detailPath={detailPath}
        sellerLabel="آگهی‌دهنده"
      />
      <ListingReportDrawer
        open={report.isOpen}
        onOpenChange={report.onOpenChange}
        body={report.body}
        onBodyChange={report.setBody}
        error={report.error}
        isPending={report.isPending}
        onSubmit={() => void report.submit()}
      />

      {!report.isOpen ? (
        <BottomNavigationPlus
          type="ads"
          details={Boolean(ad.phone || ad.sellerUserId)}
          onPlusClick={() => setContactDrawerOpen(true)}
          plusIcon={<Phone className="h-7 w-7 text-[#f9d600]" />}
        />
      ) : null}
    </div>
  );
};
