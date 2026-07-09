import { STORAGE_URL } from "@/constants";

import type { SearchFile } from "@/features/search/api/search-list/types";

export const getSearchFileUrl = (file: SearchFile) => {
  if (
    file.address.startsWith("http://") ||
    file.address.startsWith("https://")
  ) {
    return file.address;
  }

  if (
    file.title === "property_images" ||
    file.title === "advertisement_images"
  ) {
    return `${STORAGE_URL}${file.address}`;
  }

  return file.address;
};

export const getSearchResultImage = (files: SearchFile[] | undefined) => {
  return files?.find(
    (file) =>
      file.title === "advertisement_images" ||
      file.title === "property_images" ||
      file.title === "property_videos_cover",
  );
};
