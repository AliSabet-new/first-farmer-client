export type BusinessFollowPeerUser = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  isVerified: boolean;
  responseStatus: "AVAILABLE" | "BUSY";
};

export type BusinessFollowBusiness = {
  id: number;
  name: string | null;
  slug: string;
  kind: string;
  trustLevel: number;
  ownerUserId: number;
  cityName?: string | null;
  provinceName?: string | null;
  logoPath?: string | null;
  media?: {
    displayLogoUrl?: string | null;
    logoUrl?: string | null;
  };
};

export type BusinessFollowListItem = {
  id: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  user: BusinessFollowPeerUser;
};

export type BusinessFollowingListItem = {
  id: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  business: BusinessFollowBusiness;
};

export type BusinessFollowListApiResponse = {
  status: string;
  message: string;
  data: {
    data: BusinessFollowListItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
};

export type BusinessFollowingListApiResponse = {
  status: string;
  message: string;
  data: {
    data: BusinessFollowingListItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
};

export type BusinessFollowCheckApiResponse = {
  status: string;
  message: string;
  data: {
    followingBusinessIds: number[];
    followingByBusinessId: Record<string, boolean>;
  };
};

export type BusinessFollowToggleApiResponse = {
  status: string;
  message: string;
  data: {
    following: boolean;
    status: string;
  };
};
