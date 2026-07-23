import type { ClassifiedFeedItem } from "@/features/ads/api/classified-feed.types";

export type AdGridCardProps = {
  item: ClassifiedFeedItem;
  /** First-row / LCP candidates — loads eagerly. */
  priority?: boolean;
};
