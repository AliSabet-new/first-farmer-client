export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestOptions = {
  params?: Record<string, string | number | boolean | undefined>;
  headers?: HeadersInit;
  signal?: AbortSignal;
};

export type JsonRequestOptions<TBody = unknown> = RequestOptions & {
  body?: TBody;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Thrown when fetch fails (offline / DNS / abort) — never treat as logout. */
export class NetworkError extends Error {
  constructor(message = "اتصال اینترنت برقرار نیست") {
    super(message);
    this.name = "NetworkError";
  }
}

export const isNetworkFailure = (error: unknown) =>
  error instanceof NetworkError ||
  (typeof navigator !== "undefined" && !navigator.onLine);
