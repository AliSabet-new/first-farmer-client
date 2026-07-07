import { api } from "@/lib/api-client";

import type {
  CheckSavedItemsResponse,
  SaveEntityType,
  SaveItemResponse,
  UnsaveItemResponse,
} from "@/features/saved-items/api/saved-items.types";

type SaveEntityPayload = {
  entityType: SaveEntityType;
  entityId: number;
};

export const checkSavedItems = (entityType: SaveEntityType, entityIds: number[]) =>
  api.get<CheckSavedItemsResponse>("/saves/check", {
    params: { entityType, entityIds: entityIds.join(",") },
  });

export const saveItem = (payload: SaveEntityPayload) =>
  api.post<SaveItemResponse, SaveEntityPayload>("/saves", { body: payload });

export const unsaveItem = (payload: SaveEntityPayload) =>
  api.delete<UnsaveItemResponse, SaveEntityPayload>("/saves", { body: payload });
