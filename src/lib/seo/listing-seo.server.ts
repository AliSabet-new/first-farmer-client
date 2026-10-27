import {
  APP_NAME,
  getApiBase,
  getAppOrigin,
  toAbsoluteMediaUrl,
  truncateText,
} from "@/lib/seo/site-origin";

export type ListingSeoSource = {
  title: string;
  description: string;
  imageUrl: string | null;
  path: string;
};

type ApiEnvelope<T> = {
  data?: T;
};

type ProductDetailPayload = {
  id: number;
  title?: string | null;
  description?: string | null;
  media?: Array<{ filePath?: string | null; mediaKind?: string }>;
};

type AdDetailPayload = {
  id: number;
  title?: string | null;
  description?: string | null;
  media?: Array<{ filePath?: string | null; mediaKind?: string }>;
};

type BusinessDetailPayload = {
  id: number;
  slug: string;
  name?: string | null;
  description?: string | null;
  logoUrl?: string | null;
  logoPath?: string | null;
  coverPath?: string | null;
  media?: {
    logoUrl?: string | null;
    coverUrl?: string | null;
    displayLogoUrl?: string | null;
  };
};

type ServiceProviderPayload = {
  id: number;
  slug: string;
  name?: string | null;
  displayName?: string | null;
  description?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  logoPath?: string | null;
  coverPath?: string | null;
  media?: {
    logoUrl?: string | null;
    coverUrl?: string | null;
  };
};

async function fetchApiJson<T>(path: string): Promise<T | null> {
  const origin = await getAppOrigin();
  const apiBase = await getApiBase(origin);

  try {
    const response = await fetch(`${apiBase}${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      next: { revalidate: 120 },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function firstImagePath(
  media: Array<{ filePath?: string | null; mediaKind?: string }> | undefined,
): string | null {
  if (!media?.length) return null;
  const image = media.find((item) => !item.mediaKind || item.mediaKind === "IMAGE");
  return image?.filePath ?? media[0]?.filePath ?? null;
}

export async function getProductSeo(productId: number): Promise<ListingSeoSource | null> {
  if (!Number.isFinite(productId) || productId <= 0) return null;

  const json = await fetchApiJson<ApiEnvelope<ProductDetailPayload>>(
    `/owner-products/${productId}`,
  );
  const data = json?.data;
  if (!data) return null;

  const origin = await getAppOrigin();
  const title = data.title?.trim() || "محصول";
  const description =
    truncateText(data.description?.trim() || "", 200) ||
    `${title} — خرید و فروش محصول کشاورزی در ${APP_NAME}`;

  return {
    title,
    description,
    imageUrl: toAbsoluteMediaUrl(firstImagePath(data.media), origin),
    path: `/products/${data.id}`,
  };
}

export async function getAdSeo(adId: number): Promise<ListingSeoSource | null> {
  if (!Number.isFinite(adId) || adId <= 0) return null;

  const json = await fetchApiJson<ApiEnvelope<AdDetailPayload>>(
    `/classified-listings/${adId}`,
  );
  const data = json?.data;
  if (!data) return null;

  const origin = await getAppOrigin();
  const title = data.title?.trim() || "آگهی";
  const description =
    truncateText(data.description?.trim() || "", 200) ||
    `${title} — آگهی کشاورزی در ${APP_NAME}`;

  return {
    title,
    description,
    imageUrl: toAbsoluteMediaUrl(firstImagePath(data.media), origin),
    path: `/ads/${data.id}`,
  };
}

export type SupplierKindPath = "product-suppliers" | "inputs-suppliers" | "equipment-suppliers";

const SUPPLIER_KIND_LABEL: Record<SupplierKindPath, string> = {
  "product-suppliers": "تأمین‌کننده محصول",
  "inputs-suppliers": "تأمین‌کننده نهاده",
  "equipment-suppliers": "تأمین‌کننده تجهیزات",
};

export async function getSupplierSeo(
  slug: string,
  kindPath: SupplierKindPath,
): Promise<ListingSeoSource | null> {
  const safeSlug = slug.trim();
  if (!safeSlug) return null;

  const json = await fetchApiJson<ApiEnvelope<BusinessDetailPayload>>(
    `/${kindPath}/${encodeURIComponent(safeSlug)}`,
  );
  const data = json?.data;
  if (!data) return null;

  const origin = await getAppOrigin();
  const title = data.name?.trim() || SUPPLIER_KIND_LABEL[kindPath];
  const description =
    truncateText(data.description?.trim() || "", 200) ||
    `${title} — ${SUPPLIER_KIND_LABEL[kindPath]} در ${APP_NAME}`;

  const image =
    data.media?.displayLogoUrl ||
    data.media?.coverUrl ||
    data.media?.logoUrl ||
    data.logoUrl ||
    data.coverPath ||
    data.logoPath ||
    null;

  return {
    title,
    description,
    imageUrl: toAbsoluteMediaUrl(image, origin),
    path: `/${kindPath}/${encodeURIComponent(data.slug || safeSlug)}`,
  };
}

export async function getServiceProviderSeo(
  slug: string,
): Promise<ListingSeoSource | null> {
  const safeSlug = slug.trim();
  if (!safeSlug) return null;

  const json = await fetchApiJson<ApiEnvelope<ServiceProviderPayload>>(
    `/service-providers/${encodeURIComponent(safeSlug)}`,
  );
  const data = json?.data;
  if (!data) return null;

  const origin = await getAppOrigin();
  const title = data.displayName?.trim() || data.name?.trim() || "خدمات‌دهنده";
  const description =
    truncateText(data.description?.trim() || "", 200) ||
    `${title} — خدمات کشاورزی در ${APP_NAME}`;

  const image =
    data.media?.coverUrl ||
    data.media?.logoUrl ||
    data.coverUrl ||
    data.logoUrl ||
    data.coverPath ||
    data.logoPath ||
    null;

  return {
    title,
    description,
    imageUrl: toAbsoluteMediaUrl(image, origin),
    path: `/service-providers/${encodeURIComponent(data.slug || safeSlug)}`,
  };
}
