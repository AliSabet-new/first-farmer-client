import { useQuery } from "@tanstack/react-query";

import { API_URL, STORAGE_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  LandingAboutApiItem,
  LandingAboutApiResponse,
  LandingAboutItem,
} from "@/features/home/components/landing-about/api/landing-about.types";

const resolveMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

const normalizeItem = (item: LandingAboutApiItem | null): LandingAboutItem | null => {
  if (!item) return null;

  const outerImageUrl = resolveMediaUrl(item.outerImagePath);
  const title = item.title?.trim() || "";
  const subtitle = item.subtitle?.trim() || "";
  const body = item.body?.trim() || "";

  if (!outerImageUrl && !title && !subtitle && !body) {
    return null;
  }

  return {
    outerImageUrl,
    title,
    subtitle,
    body,
  };
};

export const useLandingAbout = () => {
  return useQuery({
    queryKey: ["landing", "about"],
    queryFn: async () => {
      if (!API_URL) return null;

      const response = await apiRequest<undefined, LandingAboutApiResponse>(
        `${API_URL}/landing/about`,
        "GET",
      );

      return normalizeItem(response.data?.item ?? null);
    },
  });
};
