export type ListingImageGalleryItem =
  | { source: "existing"; id: number; url: string }
  | { source: "new"; file: File; clientId: string };

export const galleryItemsToKeptIds = (items: ListingImageGalleryItem[]) =>
  items
    .filter((item): item is Extract<ListingImageGalleryItem, { source: "existing" }> => item.source === "existing")
    .map((item) => item.id);

export const galleryItemsToNewFiles = (items: ListingImageGalleryItem[]) =>
  items
    .filter((item): item is Extract<ListingImageGalleryItem, { source: "new" }> => item.source === "new")
    .map((item) => item.file);
