import { API_URL } from "@/constants";

import type { HttpMethod, JsonRequestOptions, RequestOptions } from "@/lib/api-client/api-client.types";

export type FormDataRequestOptions = RequestOptions & {
  body: FormData;
};

export { ApiError } from "@/lib/api-client/api-client.types";

let refreshPromise: Promise<boolean> | null = null;
let suppressAuthRefresh = false;

export const setSuppressAuthRefresh = (value: boolean) => {
  suppressAuthRefresh = value;
};

const resolveApiBase = () => {
  const configured =
    process.env.API_SERVER_URL?.replace(/\/$/, "") ?? API_URL?.replace(/\/$/, "") ?? "";

  if (configured.startsWith("http")) return configured;
  if (!configured && typeof window !== "undefined") {
    return window.location.origin;
  }
  if (typeof window !== "undefined" && configured.startsWith("/")) {
    return `${window.location.origin}${configured}`;
  }

  return configured;
};

/**
 * Single-flight refresh: concurrent 401s share one /auth/refresh call.
 * Returns true when a new access cookie was issued.
 */
export const refreshAccessToken = async (): Promise<boolean> => {
  if (suppressAuthRefresh) return false;
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const apiBase = resolveApiBase();
      if (!apiBase) return false;

      const res = await fetch(`${apiBase}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        // Recover from a stuck logout suppress if cookies were renewed.
        suppressAuthRefresh = false;
        return true;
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

  const execute = (): Promise<Response> =>
    fetch(url, {
      ...init,
      method,
      credentials: "include",
      signal: opts.signal,
      headers: {
        ...init.headers,
        ...(opts.headers as Record<string, string> | undefined),
      },
    });

  let res = await execute();

  // Expired / missing access token → refresh once (shared) → retry.
  if (res.status === 401 && !path.includes("/auth/refresh")) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      res = await execute();
    }
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const { ApiError } = await import("@/lib/api-client/api-client.types");
    throw new ApiError(res.status, body?.message || res.statusText, body);
  }

  return body as T;
};

export const api = {
  get: <T = unknown>(path: string, opts: RequestOptions = {}) => request<T>("GET", path, {}, opts),

  post: <T = unknown, TBody = unknown>(path: string, opts: JsonRequestOptions<TBody> = {}) =>
    request<T>(
      "POST",
      path,
      {
        body: JSON.stringify(opts.body),
        headers: { "Content-Type": "application/json" },
      },
      opts,
    ),

  patch: <T = unknown, TBody = unknown>(path: string, opts: JsonRequestOptions<TBody> = {}) =>
    request<T>(
      "PATCH",
      path,
      opts.body !== undefined
        ? { body: JSON.stringify(opts.body), headers: { "Content-Type": "application/json" } }
        : {},
      opts,
    ),

  delete: <T = unknown, TBody = unknown>(path: string, opts: JsonRequestOptions<TBody> = {}) =>
    request<T>(
      "DELETE",
      path,
      opts.body !== undefined
        ? { body: JSON.stringify(opts.body), headers: { "Content-Type": "application/json" } }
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
