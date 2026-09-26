export type ProfileStats = {
  productsCount: number;
  adsCount: number;
  savedCount: number;
  followersCount?: number;
  followingCount?: number;
  followingBusinessesCount?: number;
};

export type ProfileWallet = {
  id: number;
  balance: string | number;
  bonusBalance?: string | number;
  creditLimit?: string | number;
  balanceHeld?: string | number;
  availableToSpend?: string | number;
  availableForPromo?: string | number;
  debt?: string | number;
  withdrawable?: string | number;
  isLocked?: boolean;
  lockReason?: string | null;
};

export type ProfileVendor = {
  id: number;
  name: string;
  slug: string;
};

export type UserProfile = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  phone: string;
  email: string | null;
  username: string | null;
  avatar: string;
  role: string;
  status: string;
  isVerified: boolean;
  responseStatus: "AVAILABLE" | "BUSY";
  smsNotificationsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  wallet: ProfileWallet;
  vendor: ProfileVendor | null;
  stats: ProfileStats;
};

export type ProfileApiResponse = {
  status: "success" | "error";
  message: string;
  data: UserProfile;
};

export type ProfileBadges = {
  notifications: number;
  messages: number;
};

export type ProfileBadgesApiResponse = {
  status: "success" | "error";
  message: string;
  data: { unread: number };
};
