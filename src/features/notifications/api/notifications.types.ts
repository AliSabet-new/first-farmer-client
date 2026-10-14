export type NotificationType =
  | "ORDER"
  | "ORDER_STATUS"
  | "PAYMENT"
  | "VENDOR_APPROVAL"
  | "PRODUCT_APPROVAL"
  | "LISTING_APPROVAL"
  | "COMMENT_APPROVAL"
  | "RATING"
  | "SYSTEM"
  | "PROMOTION"
  | "MESSAGE"
  | "BUSINESS_APPLICATION"
  | "PRODUCT_SUPPLY_REQUEST"
  | "PRODUCT_SUPPLY_BID"
  | "PRODUCT_SUPPLY_ORDER"
  | "INPUTS_SUPPLY_REQUEST"
  | "INPUTS_SUPPLY_BID"
  | "INPUTS_SUPPLY_ORDER";

export type NotificationStatus = "UNREAD" | "READ";

export type NotificationApiItem = {
  id: number;
  type: NotificationType;
  status: NotificationStatus;
  title: string;
  message: string;
  actionUrl: string | null;
  imageUrl: string | null;
  metadata: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
};

export type NotificationPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type NotificationListApiResponse = {
  status: string;
  message: string;
  data: {
    data: NotificationApiItem[];
    pagination: NotificationPagination;
  };
};

export type NotificationUnreadCountResponse = {
  status: string;
  message: string;
  data: { unread: number };
};
