import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import type { ListingVideo } from "@/features/video/api/video.types";

export type LandingVideoStory = {
  id: string;
  title: string;
  videos: ListingVideo[];
};

type LandingStoriesResponse = {
  status: string;
  data?: { items?: LandingVideoStory[] };
};

export const useLandingVideoStories = () => {
  return useQuery({
    queryKey: ["landing", "video-stories"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingVideoStory[];
      const response = await apiRequest<undefined, LandingStoriesResponse>(
        `${API_URL}/landing/stories`,
        "GET",
      );
      return response.data?.items ?? [];
    },
    staleTime: 30_000,
  });
};
