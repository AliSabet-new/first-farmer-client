import { resolveListingMediaUrl } from "@/features/ads/api/listing-media.utils";
import type { ListingImageGalleryItem } from "@/features/products/create/components/listing-image-gallery.types";

type ListingMediaInput = {
  id: number;
  filePath: string;
  mediaKind: "IMAGE" | "VIDEO";
  sortOrder: number;
};

export const mapListingMediaToGalleryItems = (media: ListingMediaInput[] | undefined | null) =>
  [...(media ?? [])]
    .filter((item) => item.mediaKind === "IMAGE")
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((item) => {
      const url = resolveListingMediaUrl(item.filePath);
      if (!url) return null;
      return { source: "existing" as const, id: item.id, url };
    })
    .filter((item): item is Extract<ListingImageGalleryItem, { source: "existing" }> => item != null);
