"use client";

import { SimilarAdsSwiper } from "@/features/listing-detail/components/similar-ads-swiper.view";
import { SimilarProductsSwiper } from "@/features/listing-detail/components/similar-products-swiper.view";
import {
  useSimilarAds,
  useSimilarProducts,
} from "@/features/listing-detail/api/use-similar-listings.api";

type ListingDetailSimilarSectionProps = {
  listingId: number;
  showAds?: boolean;
  showProducts?: boolean;
};

export const ListingDetailSimilarSection = ({
  listingId,
  showAds = true,
  showProducts = true,
}: ListingDetailSimilarSectionProps) => {
  const { data: similarAds = [], isLoading: similarAdsLoading } = useSimilarAds(
    showAds ? listingId : null,
  );
  const { data: similarProducts = [], isLoading: similarProductsLoading } = useSimilarProducts(
    showProducts ? listingId : null,
  );

  const showAdsSection = showAds && (similarAdsLoading || similarAds.length > 0);
  const showProductsSection = showProducts && (similarProductsLoading || similarProducts.length > 0);

  if (!showAdsSection && !showProductsSection) return null;

  return (
    <>
      {showAdsSection ? (
        <SimilarAdsSwiper items={similarAds} isLoading={similarAdsLoading} />
      ) : null}
      {showProductsSection ? (
        <SimilarProductsSwiper items={similarProducts} isLoading={similarProductsLoading} />
      ) : null}
    </>
  );
};
