import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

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

export const checkSavedItems = (
  token: string,
  entityType: SaveEntityType,
  entityIds: number[],
) => {
  const params = new URLSearchParams({
    entityType,
    entityIds: entityIds.join(","),
  });

  return apiRequest<undefined, CheckSavedItemsResponse>(
    `${API_URL}/saves/check?${params.toString()}`,
    "GET",
    undefined,
    { Authorization: `Bearer ${token}` },
  );
};

export const saveItem = (token: string, payload: SaveEntityPayload) =>
  apiRequest<SaveEntityPayload, SaveItemResponse>(`${API_URL}/saves`, "POST", payload, {
    Authorization: `Bearer ${token}`,
  });

export const unsaveItem = (token: string, payload: SaveEntityPayload) =>
  apiRequest<SaveEntityPayload, UnsaveItemResponse>(`${API_URL}/saves`, "DELETE", payload, {
    Authorization: `Bearer ${token}`,
  });
