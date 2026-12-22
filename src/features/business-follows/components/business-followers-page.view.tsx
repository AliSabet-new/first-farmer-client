"use client";

import { BusinessFollowersListPageView } from "@/features/business-follows/components/business-followers-list-page.view";
import { useBusinessBySlug } from "@/features/businesses/api/use-business-by-slug.api";
import { Skeleton } from "@/components/ui/skeleton";
import { useDurableDetailLoading } from "@/providers/durable-query-cache-provider";

type BusinessFollowersPageViewProps = {
  slug: string;
};

export const BusinessFollowersPageView = ({ slug }: BusinessFollowersPageViewProps) => {
  const { data: business, isLoading } = useBusinessBySlug(slug);
  const showLoading = useDurableDetailLoading(Boolean(business), isLoading);

  if (showLoading) {
    return (
      <div className="mx-auto min-h-dvh max-w-md space-y-2 bg-muted/30 p-4" dir="rtl">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (!business?.id) {
    return (
      <p className="px-4 py-10 text-center text-sm text-muted-foreground" dir="rtl">
        فروشگاه پیدا نشد
      </p>
    );
  }

  return (
    <BusinessFollowersListPageView
      businessId={business.id}
      businessSlug={business.slug}
      title="دنبال‌کنندگان فروشگاه"
    />
  );
};
