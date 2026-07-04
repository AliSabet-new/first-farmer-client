export type EventMediaApiItem = {
  id: number;
  filePath: string;
  mediaKind: string;
  sortOrder: number;
};

export type EventFeedApiItem = {
  id: number;
  title: string;
  slug: string;
  startsAt: string;
  endsAt: string | null;
  location: string | null;
  description: string | null;
  category: string | null;
  executor: string | null;
  sponsor: string | null;
  createdAt: string;
  coverImage: string | null;
};

export type EventDetailApiItem = EventFeedApiItem & {
  updatedAt: string;
  media: EventMediaApiItem[];
};

export type EventFeedPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type EventFeedApiResponse = {
  status: string;
  message: string;
  data: {
    data: EventFeedApiItem[];
    pagination: EventFeedPagination;
  };
};

export type EventDetailApiResponse = {
  status: string;
  message: string;
  data: EventDetailApiItem;
};

export type EventFeedItem = {
  id: number;
  title: string;
  slug: string;
  coverImageUrl: string | null;
  locationLabel: string;
  startsAt: string;
  endsAt: string | null;
  endTimeLabel: string | null;
  dateLabel: string;
  description: string | null;
  category: string | null;
  executor: string | null;
  sponsor: string | null;
};

export type EventDetailItem = EventFeedItem & {
  images: Array<{ id: number; url: string }>;
  updatedAt: string;
};
