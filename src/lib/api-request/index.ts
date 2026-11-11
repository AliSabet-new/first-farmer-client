import type { FormDataFields } from "@/lib/api-request/types";

const resolveRequestUrl = (url: string) => {
  if (typeof window !== "undefined") return url;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (!url.startsWith("/")) return url;

  const apiServer = process.env.API_SERVER_URL?.replace(/\/$/, "") ?? "";
  const origin =
    apiServer.replace(/\/api\/v1$/, "") ||
    process.env.NEXT_PUBLIC_STORAGE_URL?.replace(/\/$/, "") ||
    "http://127.0.0.1:5000";

  return `${origin}${url}`;
};

export const apiRequest = async <T, U>(
  url: string,
  method: "POST" | "GET" | "PATCH" | "DELETE",
  data?: T,
  headers?: Record<string, string>,
  init?: RequestInit,
): Promise<U> => {
  const response = await fetch(resolveRequestUrl(url), {
    ...init,
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
      ...init?.headers,
    },
    body: data ? JSON.stringify(data) : undefined,
  });

  if (response.ok) {
    return response.json() as Promise<U>;
  }

  const errorResponse = await response.json();
  throw new Error(errorResponse.message || "Request failed");
};

export const createFormData = <T extends object>(
  data: FormDataFields<T>,
): FormData => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === null || value === undefined) return;

    if (typeof value === "string" && value === "") return;

    if (value instanceof File || value instanceof Blob) {
      formData.append(key, value);
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item instanceof File) {
          formData.append(key, item);
        } else if (item !== null && item !== undefined && item !== "") {
          formData.append(key, String(item));
        }
      });
      return;
    }

    formData.append(key, String(value));
  });

  return formData;
};

export const apiFormDataRequest = async <T extends object, U>(
  url: string,
  method: "POST" | "PATCH" | "PUT",
  data: FormDataFields<T>,
  headers?: Record<string, string>,
): Promise<U> => {
  const formData = createFormData(data);

  const response = await fetch(url, {
    method,
    headers,
    body: formData,
  });

  if (response.ok) {
    return response.json() as Promise<U>;
  }

  const errorResponse = await response.json();
  throw new Error(errorResponse.message || "Request failed");
};

