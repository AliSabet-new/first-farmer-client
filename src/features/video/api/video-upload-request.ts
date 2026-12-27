"use client";

import {
  ApiError,
  NetworkError,
  api,
  refreshAccessToken,
} from "@/lib/api-client";
import { readEntryChannel } from "@/lib/entry-channel";

import { resolveVideoTusApiBase } from "@/features/video/utils/resolve-video-tus-api-base";

type VideoJson = {
  status?: string;
  message?: string;
};

const canUseDirectVideoApi = (basePath: string) =>
  typeof window !== "undefined" &&
  basePath === "/videos" &&
  resolveVideoTusApiBase().startsWith("http");

const parseJson = async (res: Response) =>
  (await res.json().catch(() => null)) as VideoJson | null;

/**
 * User video init talks to Arvan and can take longer than Next's 30s rewrite
 * proxy. In the browser, send those calls straight to the API origin.
 */
const directVideoRequest = async <T>(
  method: "GET" | "POST" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> => {
  const url = `${resolveVideoTusApiBase()}${path.startsWith("/") ? path : `/${path}`}`;

  const execute = async () => {
    try {
      return await fetch(url, {
        method,
        credentials: "include",
        headers: {
          Accept: "application/json",
          "X-Entry-Channel": readEntryChannel(),
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new NetworkError();
    }
  };

  let res = await execute();

  if (res.status === 401) {
    const refreshResult = await refreshAccessToken();
    if (refreshResult === "ok") {
      res = await execute();
    } else if (refreshResult === "transient") {
      throw new NetworkError();
    }
  }

  const payload = await parseJson(res);
  if (!res.ok) {
    throw new ApiError(
      res.status,
      payload?.message || res.statusText || "آپلود ویدیو ناموفق بود.",
      payload,
    );
  }

  return payload as T;
};

export const videoUploadGet = <T>(basePath: string, path: string) => {
  if (!canUseDirectVideoApi(basePath)) {
    return api.get<T>(`${basePath}${path}`);
  }
  return directVideoRequest<T>("GET", `${basePath}${path}`);
};

export const videoUploadPost = <T>(
  basePath: string,
  path: string,
  body?: unknown,
) => {
  if (!canUseDirectVideoApi(basePath)) {
    return api.post<T>(`${basePath}${path}`, { body });
  }
  return directVideoRequest<T>("POST", `${basePath}${path}`, body);
};

export const videoUploadDelete = <T>(basePath: string, path: string) => {
  if (!canUseDirectVideoApi(basePath)) {
    return api.delete<T>(`${basePath}${path}`);
  }
  return directVideoRequest<T>("DELETE", `${basePath}${path}`);
};
