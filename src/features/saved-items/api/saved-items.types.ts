export type SaveEntityType =
  | "CLASSIFIED"
  | "OWNER_PRODUCT"
  | "SERVICE_REQUEST"
  | "FEED_ITEM"
  | "ARTICLE";

export type SavedItemRecord = {
  id: number;
  userId: number;
  entityType: SaveEntityType;
  entityId: number;
  createdAt: string;
};

export type CheckSavedItemsResponse = {
  status: string;
  data: {
    savedEntityIds: number[];
    savedByEntityId: Record<string, boolean>;
  };
};

export type SaveItemResponse = {
  status: string;
  message: string;
  data: {
    saved: boolean;
    item?: SavedItemRecord;
  };
};

export type UnsaveItemResponse = {
  status: string;
  message: string;
  data: {
    saved: false;
  };
};
