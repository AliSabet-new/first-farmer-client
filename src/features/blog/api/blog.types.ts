export type BlogPodcastVideoPlayback = {
  publicId: string;
  playerUrl: string | null;
  hlsUrl: string | null;
  mp4Url: string | null;
  thumbnailUrl: string | null;
  durationSec: number | null;
};

export type BlogPodcastGroupSummaryApi = {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  coverImagePath?: string | null;
  sortOrder?: number;
  episodeCount?: number;
};

export type BlogPostApiItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImagePath: string | null;
  audioPath?: string | null;
  videoPublicId?: string | null;
  durationSeconds?: number | null;
  episodeNumber?: number | null;
  podcastGroupId?: number | null;
  hostName?: string | null;
  guestName?: string | null;
  guestTitle?: string | null;
  categoryId: number | null;
  categoryName: string | null;
  tags: { id: number; name: string; slug: string }[];
  publishedAt: string | null;
  viewCount: number;
  createdAt: string;
  readingTimeMinutes?: number | null;
};

export type BlogPostDetailApiItem = BlogPostApiItem & {
  authorUserId: number;
  body: string | null;
  status: string;
  approvalStatus: string;
  updatedAt: string;
  authorName: string | null;
  videoPlayback?: BlogPodcastVideoPlayback | null;
  previousEpisodeId?: number | null;
  nextEpisodeId?: number | null;
  previousEpisode?: BlogPostApiItem | null;
  nextEpisode?: BlogPostApiItem | null;
  podcastGroup?: BlogPodcastGroupSummaryApi | null;
};

export type BlogPodcastGroupDetailApi = BlogPodcastGroupSummaryApi & {
  episodes: BlogPostApiItem[];
};

export type BlogTagDisplayStyle = "AUTO" | "BOLD" | "NORMAL" | "BANNER";

export type BlogTagApiItem = {
  id: number;
  name: string;
  slug: string;
  postCount?: number;
  todayCount?: number;
  coverImagePath?: string | null;
  coverImageUrl?: string | null;
  icon?: string | null;
  iconUrl?: string | null;
  displayStyle?: BlogTagDisplayStyle;
  isBold?: boolean;
  sortOrder?: number;
};

export type BlogFeedPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type BlogFeedApiResponse = {
  status: string;
  message: string;
  data: {
    data: BlogPostApiItem[];
    pagination: BlogFeedPagination;
  };
};

export type BlogPostApiResponse = {
  status: string;
  message: string;
  data: BlogPostDetailApiItem;
};

export type BlogTagsApiResponse = {
  status: string;
  message: string;
  data: BlogTagApiItem[];
};

export type BlogSpotlightApiResponse = {
  status: string;
  message: string;
  data: BlogPostApiItem | null;
};

export type BlogRecommendedApiResponse = {
  status: string;
  message: string;
  data: BlogPostApiItem[];
};

export type BlogPostItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  audioUrl: string | null;
  videoPublicId: string | null;
  durationSeconds: number | null;
  episodeNumber: number | null;
  podcastGroupId: number | null;
  hostName: string | null;
  guestName: string | null;
  guestTitle: string | null;
  categoryName: string | null;
  tags: { id: number; name: string; slug: string }[];
  publishedAt: string | null;
  displayTime: string;
  viewCount: number;
  readingTimeMinutes: number;
};

export type BlogPodcastGroupSummary = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  episodeCount: number;
};

export type BlogPodcastGroupDetail = BlogPodcastGroupSummary & {
  episodes: BlogPostItem[];
};

export type BlogPostDetailItem = BlogPostItem & {
  body: string | null;
  authorName: string | null;
  dateLabel: string;
  readingTimeMinutes: number;
  updatedAt: string;
  videoPlayback: BlogPodcastVideoPlayback | null;
  previousEpisode: BlogPostItem | null;
  nextEpisode: BlogPostItem | null;
  podcastGroup: BlogPodcastGroupSummary | null;
};

export type BlogFeedFilters = {
  search?: string;
  tag?: string | null;
  excludeId?: number | null;
};
