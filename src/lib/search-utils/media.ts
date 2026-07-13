import { STORAGE_URL } from "@/constants";

import type { SearchFile } from "@/features/search/api/search-list/types";

export const getSearchFileUrl = (file: SearchFile) => {
  const address = file.address?.trim();
  if (!address) return "";

  if (address.startsWith("http://") || address.startsWith("https://")) {
    return address;
  }

  if (!STORAGE_URL) {
    return address.startsWith("/") ? address : `/${address}`;
  }

  return `${STORAGE_URL}${address.startsWith("/") ? address : `/${address}`}`;
};

export const getSearchResultImage = (files: SearchFile[] | undefined) => {
  if (!files?.length) return undefined;

  const preferred = files.find(
    (file) =>
      (file.title === "advertisement_images" ||
        file.title === "property_images" ||
        file.title === "property_videos_cover") &&
      Boolean(file.address?.trim()),
  );

  if (preferred) return preferred;

  return files.find((file) => Boolean(file.address?.trim()));
};

export const isValidSearchImageSrc = (src: string) => {
  if (!src) return false;
  if (src.startsWith("/")) return true;
  return URL.canParse(src);
};
