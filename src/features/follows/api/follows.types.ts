export type FollowPeerUser = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  isVerified: boolean;
  responseStatus: "AVAILABLE" | "BUSY";
};

export type FollowListItem = {
  id: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  user: FollowPeerUser;
};

export type FollowListApiResponse = {
  status: string;
  message: string;
  data: {
    data: FollowListItem[];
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

export type FollowCheckApiResponse = {
  status: string;
  message: string;
  data: {
    followingUserIds: number[];
    followingByUserId: Record<string, boolean>;
  };
};

export type FollowToggleApiResponse = {
  status: string;
  message: string;
  data: {
    following: boolean;
    status: string;
  };
};

export type PublicUserProfile = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  username: string | null;
  isVerified: boolean;
  responseStatus: "AVAILABLE" | "BUSY";
  createdAt: string;
  stats: {
    productsCount: number;
    adsCount: number;
    followersCount: number;
    followingCount: number;
    followingBusinessesCount?: number;
  };
  isOwnProfile: boolean;
  isFollowing: boolean;
};

export type PublicUserProfileApiResponse = {
  status: string;
  message: string;
  data: PublicUserProfile;
};

export type ListingOwner = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  isVerified: boolean;
  responseStatus: "AVAILABLE" | "BUSY" | null;
  sellerBadges?: Array<{ slug: string; label: string }> | null;
};
