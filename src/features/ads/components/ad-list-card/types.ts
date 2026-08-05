import type { ClassifiedFeedItem } from "@/features/ads/api/classified-feed.types";

export type AdListCardProps = {
  item: ClassifiedFeedItem;
  priority?: boolean;
};
