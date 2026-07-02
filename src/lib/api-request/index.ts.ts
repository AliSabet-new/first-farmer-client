import type { FormDataFields } from "@/lib/api-request/types";

export const apiRequest = async <T, U>(
  url: string,
  method: "POST" | "GET" | "PATCH" | "DELETE",
  data?: T,
  headers?: Record<string, string>
): Promise<U> => {
  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: data ? JSON.stringify(data) : undefined,
  });

  if (response.ok) {
    return response.json() as Promise<U>;
  } else {
    const errorResponse = await response.json();
    throw new Error(errorResponse.message || "Request failed");
  }
};

export const createFormData = <T extends object>(
  data: FormDataFields<T>
): FormData => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === null || value === undefined) return;

    // skip empty string (but allow "0")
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
  headers?: Record<string, string>
): Promise<U> => {
  const formData = createFormData(data);

  const response = await fetch(url, {
    method,
    headers, // don't set content-type; browser handles it
    body: formData,
  });

  if (response.ok) {
    return response.json() as Promise<U>;
  } else {
    const errorResponse = await response.json();
    throw new Error(errorResponse.message || "Request failed");
  }
};
