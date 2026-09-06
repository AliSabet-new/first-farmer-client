import { API_URL } from "@/constants";

import type {
  HttpMethod,
  JsonRequestOptions,
  RequestOptions,
} from "@/lib/api-client/api-client.types";
import { ApiError, NetworkError } from "@/lib/api-client/api-client.types";

export type FormDataRequestOptions = RequestOptions & {
  body: FormData;
};

export { ApiError, NetworkError, isNetworkFailure } from "@/lib/api-client/api-client.types";

let refreshPromise: Promise<boolean> | null = null;
let suppressAuthRefresh = false;

export const setSuppressAuthRefresh = (value: boolean) => {
  suppressAuthRefresh = value;
};

/**
 * Browser must call the same-origin `/api/v1` rewrite so httpOnly cookies are
 * sent and Set-Cookie from refresh/logout is applied. Never hit the API host
 * directly from the browser (cross-origin cookies break silently).
 */
const resolveApiBase = () => {
  const publicApi = API_URL?.replace(/\/$/, "") || "/api/v1";

  if (typeof window !== "undefined") {
    if (publicApi.startsWith("http")) return publicApi;
    return `${window.location.origin}${publicApi.startsWith("/") ? publicApi : `/${publicApi}`}`;
  }

  const configured =
    process.env.API_SERVER_URL?.replace(/\/$/, "") ?? publicApi;

  if (configured.startsWith("http")) return configured;
  return configured;
};

const isTransientStatus = (status: number) =>
  status === 408 || status === 425 || status === 429 || status >= 500;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isBrowserOffline = () =>
  typeof navigator !== "undefined" && !navigator.onLine;

const postRefresh = (apiBase: string, signal?: AbortSignal) =>
  fetch(`${apiBase}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    signal,
  });

/**
 * Single-flight refresh: concurrent 401s share one `/auth/refresh` call.
 * Returns true when a new access cookie was issued.
 *
 * - 401/403 from refresh → definitive logout (server clears cookies)
 * - 5xx / network → keep session; caller should not force re-login
 */
export const refreshAccessToken = async (): Promise<boolean> => {
  if (suppressAuthRefresh) return false;
  if (refreshPromise) return refreshPromise;

  const apiBase = resolveApiBase();
  if (!apiBase) return false;

  refreshPromise = (async () => {
    try {
      if (isBrowserOffline()) return false;

      let res = await postRefresh(apiBase).catch(() => null);

      // One retry for gateway/transient failures (matches Meydan resilience needs).
      if (res && isTransientStatus(res.status)) {
        await sleep(350);
        res = await postRefresh(apiBase).catch(() => null);
      }

      if (!res) return false;

      if (res.ok) {
        suppressAuthRefresh = false;
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("auth:success"));
        }
        return true;
      }

      // Invalid/expired refresh — cookies are cleared by the API Set-Cookie.
      // Never treat offline blips as logout (network already returned null above).
      if (res.status === 401 || res.status === 403) {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("auth:logout"));
        }
        return false;
      }

      return false;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

const buildUrl = (
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
): string => {
  const apiBase = resolveApiBase();
  const url = path.startsWith("http")
    ? new URL(path)
    : new URL(path.replace(/^\//, ""), `${apiBase}/`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) url.searchParams.set(key, String(value));
    });
  }

  return url.toString();
};

const request = async <T>(
  method: HttpMethod,
  path: string,
  init: RequestInit,
  opts: RequestOptions,
): Promise<T> => {
  const url = buildUrl(path, opts.params);

  const execute = async (): Promise<Response> => {
    try {
      return await fetch(url, {
        ...init,
        method,
        credentials: "include",
        signal: opts.signal,
        headers: {
          ...init.headers,
          ...(opts.headers as Record<string, string> | undefined),
        },
      });
    } catch {
      throw new NetworkError();
    }
  };

  let res = await execute();

  // Expired / missing access token → refresh once (shared) → retry.
  if (res.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      res = await execute();
    } else if (isBrowserOffline()) {
      // Refresh failed because we're offline — do not surface a fake auth death.
      throw new NetworkError();
    }
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(res.status, body?.message || res.statusText, body);
  }

  return body as T;
};

export const api = {
  get: <T = unknown>(path: string, opts: RequestOptions = {}) =>
    request<T>("GET", path, {}, opts),

  post: <T = unknown, TBody = unknown>(
    path: string,
    opts: JsonRequestOptions<TBody> = {},
  ) =>
    request<T>(
      "POST",
      path,
      {
        body: JSON.stringify(opts.body),
        headers: { "Content-Type": "application/json" },
      },
      opts,
    ),

  patch: <T = unknown, TBody = unknown>(
    path: string,
    opts: JsonRequestOptions<TBody> = {},
  ) =>
    request<T>(
      "PATCH",
      path,
      opts.body !== undefined
        ? {
            body: JSON.stringify(opts.body),
            headers: { "Content-Type": "application/json" },
          }
        : {},
      opts,
    ),

  put: <T = unknown, TBody = unknown>(
    path: string,
    opts: JsonRequestOptions<TBody> = {},
  ) =>
    request<T>(
      "PUT",
      path,
      opts.body !== undefined
        ? {
            body: JSON.stringify(opts.body),
            headers: { "Content-Type": "application/json" },
          }
        : {},
      opts,
    ),

  delete: <T = unknown, TBody = unknown>(
    path: string,
    opts: JsonRequestOptions<TBody> = {},
  ) =>
    request<T>(
      "DELETE",
      path,
      opts.body !== undefined
        ? {
            body: JSON.stringify(opts.body),
            headers: { "Content-Type": "application/json" },
          }
        : {},
      opts,
    ),
};

export const apiForm = {
  post: <T = unknown>(path: string, opts: FormDataRequestOptions) =>
    request<T>("POST", path, { body: opts.body }, opts),

  patch: <T = unknown>(path: string, opts: FormDataRequestOptions) =>
    request<T>("PATCH", path, { body: opts.body }, opts),
};
