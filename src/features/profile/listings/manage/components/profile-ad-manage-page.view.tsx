"use client";

import { useMyAdDetail } from "@/features/profile/listings/api/use-my-ad-detail.api";
import { ListingManagePageView } from "@/features/profile/listings/manage/components/listing-manage-page.view";

export const ProfileAdManagePageView = ({ adId }: { adId: number }) => {
  const { data, isLoading, isError } = useMyAdDetail(adId);

  return (
    <ListingManagePageView
      kind="ads"
      listingId={adId}
      detail={data}
      isLoading={isLoading}
      isError={isError}
    />
  );
};
