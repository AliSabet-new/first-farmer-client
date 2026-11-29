"use client";

import { useQuery } from "@tanstack/react-query";

import { adminApi } from "@/features/admin/api/admin.api";

type CategoryItem = {
  orderCode: string;
  title: string;
};

const ITEM_DOMAINS = ["CLASSIFIED", "OWNER_PRODUCT"] as const;
type ItemDomain = (typeof ITEM_DOMAINS)[number];

const isItemDomain = (value: string): value is ItemDomain =>
  value === "CLASSIFIED" || value === "OWNER_PRODUCT";

const HEADING: Record<ItemDomain, string> = {
  CLASSIFIED: "آگهی‌های این دسته",
  OWNER_PRODUCT: "محصولات این دسته",
};

type CategoryItemsListProps = {
  categoryId: number;
  domain: string;
};

export const CategoryItemsList = ({ categoryId, domain }: CategoryItemsListProps) => {
  const type = isItemDomain(domain) ? domain : null;

  const query = useQuery({
    queryKey: ["admin", "categories", categoryId, "items", type],
    enabled: type != null,
    queryFn: async () => {
      const response = await adminApi.get<CategoryItem[]>(`categories/${categoryId}/items`, { type: type! });
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  if (!type) return null;

  const items = query.data ?? [];

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{HEADING[type]}</h3>
        {query.isSuccess ? (
          <span className="text-xs text-muted-foreground">{items.length.toLocaleString("fa-IR")}</span>
        ) : null}
      </div>

      {query.isLoading ? <p className="text-sm text-muted-foreground">در حال بارگذاری...</p> : null}

      {query.isError ? <p className="text-sm text-destructive">بارگذاری فهرست ناموفق بود.</p> : null}

      {query.isSuccess && items.length === 0 ? (
        <p className="text-sm text-muted-foreground">موردی در این دسته نیست.</p>
      ) : null}

      {items.length > 0 ? (
        <ul className="max-h-64 divide-y overflow-y-auto rounded-lg border">
          {items.map((item) => (
            <li key={item.orderCode} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span className="min-w-0 truncate">{item.title.trim() || "بدون عنوان"}</span>
              <span className="shrink-0 font-mono text-xs text-muted-foreground" dir="ltr">
                {item.orderCode}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
};
