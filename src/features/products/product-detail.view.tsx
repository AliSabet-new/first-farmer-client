"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { toast } from "sonner";

import { BottomNavigationPlus } from "@/components/bottom-navigation-plus";
import { ListingDetailSimilarSection } from "@/features/listing-detail/components/listing-detail-similar-section.view";
import { createReport } from "@/features/products/api/create-report.api";
import { useProductDetail } from "@/features/products/api/use-product-detail.api";
import { ProductDetailContactBar } from "@/features/products/components/product-detail/product-detail-contact-bar.view";
import { ProductDetailDescription } from "@/features/products/components/product-detail/product-detail-description.view";
import { ProductDetailGallery } from "@/features/products/components/product-detail/product-detail-gallery.view";
import { ProductDetailHeader } from "@/features/products/components/product-detail/product-detail-header.view";
import { ProductDetailInfo } from "@/features/products/components/product-detail/product-detail-info.view";
import { ProductDetailReportDrawer } from "@/features/products/components/product-detail/product-detail-report-drawer.view";
import { ProductDetailReviews } from "@/features/products/components/product-detail/product-detail-reviews.view";
import { ListingDetailShimmer } from "@/features/listing-detail/components/listing-detail-shimmer.view";
import { ProductDetailUserLinks } from "@/features/products/components/product-detail/product-detail-user-links.view";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { getAuthToken } from "@/lib/auth-token";
import { useFloatNav } from "@/store/use-float-nav";

const ProductDetailMap = dynamic(
  () =>
    import("@/features/products/components/product-detail/product-detail-map.view").then(
      (mod) => mod.ProductDetailMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="mx-3 mt-4 h-[150px] animate-pulse rounded-xl bg-slate-100" />
    ),
  },
);

type ProductDetailViewProps = {
  productId: number;
};

export const ProductDetailView = ({ productId }: ProductDetailViewProps) => {
  const { product, isLoading, isError } = useProductDetail(productId);
  const [contactDrawerOpen, setContactDrawerOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportBody, setReportBody] = useState("");
  const [reportError, setReportError] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const setFloatNavVisible = useFloatNav((state) => state.setIsVisible);
  const hasMounted = useHasMounted();
  const token = hasMounted ? getAuthToken() : undefined;

  useEffect(() => {
    setFloatNavVisible(!reportOpen);
    return () => setFloatNavVisible(true);
  }, [reportOpen, setFloatNavVisible]);

  const handleReportOpen = useCallback(() => {
    if (!token) {
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(`/products/${productId}`)}`;
      return;
    }
    setReportOpen(true);
  }, [productId, token]);

  const sendReport = async () => {
    if (!token) return;

    if (reportBody.trim().length < 10) {
      setReportError("توضیحات باید حداقل ۱۰ کاراکتر باشد");
      return;
    }

    setReportError("");
    setReportLoading(true);

    try {
      await createReport(token, {
        entityType: "LISTING",
        entityId: productId,
        description: reportBody.trim(),
      });
      toast.success("گزارش شما ثبت شد");
      setReportBody("");
      setReportOpen(false);
    } catch (error) {
      setReportError(
        error instanceof Error ? error.message : "خطا در ارسال گزارش",
      );
    } finally {
      setReportLoading(false);
    }
  };

  if (isLoading) {
    return <ListingDetailShimmer similarSectionTitle="محصولات مشابه" />;
  }

  if (isError || !product) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-base font-bold text-gray-900">محصول یافت نشد</p>
        <p className="text-sm text-gray-500">
          ممکن است حذف شده یا منقضی شده باشد.
        </p>
        <Link
          href="/products"
          className="rounded-xl bg-newreezGreen px-5 py-2.5 text-sm font-semibold text-white"
        >
          بازگشت به لیست محصولات
        </Link>
      </div>
    );
  }

  const hasMapCoords = product.latitude !== null && product.longitude !== null;

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-white pb-28 select-none">
      <ProductDetailHeader
        title={product.title}
        save={{
          entityType: "OWNER_PRODUCT",
          entityId: product.id,
          detailPath: `/products/${product.id}`,
        }}
      />
      <ProductDetailGallery product={product} />
      <ProductDetailInfo product={product} />
      <ProductDetailDescription product={product} />
      {hasMapCoords ? (
        <ProductDetailMap
          latitude={product.latitude!}
          longitude={product.longitude!}
        />
      ) : null}
      <ProductDetailUserLinks onReport={handleReportOpen} />
      <ProductDetailReviews productId={product.id} />
      <ListingDetailSimilarSection listingId={product.id} showAds={false} />
      <ProductDetailContactBar
        product={product}
        contextType="OWNER_PRODUCT"
        drawerOpen={contactDrawerOpen}
        onDrawerOpenChange={setContactDrawerOpen}
      />
      <ProductDetailReportDrawer
        open={reportOpen}
        onOpenChange={setReportOpen}
        reportBody={reportBody}
        onReportBodyChange={setReportBody}
        reportError={reportError}
        loading={reportLoading}
        onSubmit={sendReport}
      />

      {!reportOpen ? (
        <BottomNavigationPlus
          type="land"
          details={Boolean(product.phone || product.sellerUserId)}
          onPlusClick={() => setContactDrawerOpen(true)}
          plusIcon={<Phone className="h-7 w-7 text-[#f9d600]" />}
        />
      ) : null}
    </div>
  );
};
