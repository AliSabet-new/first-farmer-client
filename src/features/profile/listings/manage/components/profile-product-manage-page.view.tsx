"use client";

import { useMyProductDetail } from "@/features/profile/listings/api/use-my-product-detail.api";
import { ListingManagePageView } from "@/features/profile/listings/manage/components/listing-manage-page.view";

export const ProfileProductManagePageView = ({ productId }: { productId: number }) => {
  const { data, isLoading, isError } = useMyProductDetail(productId);

  return (
    <ListingManagePageView
      kind="products"
      listingId={productId}
      detail={data}
      isLoading={isLoading}
      isError={isError}
    />
  );
};
