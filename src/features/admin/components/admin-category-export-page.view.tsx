"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API_URL } from "@/constants";
import { adminApi } from "@/features/admin/api/admin.api";
import type { ApiResponse } from "@/features/admin/api/admin.types";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { userHasPermission, type AdminPermission } from "@/features/admin/config/admin-permissions";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { refreshAccessToken } from "@/lib/api-client";

type ExportCategory = {
  id: number;
  name: string;
  domain: string;
  parentId: number | null;
};

type ExportType = "AD" | "PRODUCT" | "ALL";

const DOMAIN_LABEL: Record<string, string> = {
  CLASSIFIED: "آگهی",
  OWNER_PRODUCT: "محصول",
};

const domainsForType = (type: ExportType): string[] => {
  if (type === "AD") return ["CLASSIFIED"];
  if (type === "PRODUCT") return ["OWNER_PRODUCT"];
  return ["CLASSIFIED", "OWNER_PRODUCT"];
};

const categoryPath = (category: ExportCategory, byId: Map<number, ExportCategory>) => {
  const parts = [category.name];
  const seen = new Set<number>([category.id]);
  let parentId = category.parentId;
  while (parentId != null && !seen.has(parentId)) {
    const parent = byId.get(parentId);
    if (!parent) break;
    seen.add(parent.id);
    parts.unshift(parent.name);
    parentId = parent.parentId;
  }
  return parts.join(" › ");
};

const nativeSelectClassName =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50";

const resolveApiBase = () => {
  const publicApi = API_URL?.replace(/\/$/, "") || "/api/v1";
  if (typeof window === "undefined") return publicApi;
  if (publicApi.startsWith("http")) {
    try {
      const path = new URL(publicApi).pathname.replace(/\/$/, "") || "/api/v1";
      return `${window.location.origin}${path.startsWith("/") ? path : `/${path}`}`;
    } catch {
      return `${window.location.origin}/api/v1`;
    }
  }
  return `${window.location.origin}${publicApi.startsWith("/") ? publicApi : `/${publicApi}`}`;
};

const downloadCategoryExport = async (categoryId: number, type: ExportType, title: string) => {
  const url = new URL("category-exports", `${resolveApiBase()}/admin/`);
  url.searchParams.set("categoryId", String(categoryId));
  url.searchParams.set("type", type);
  if (title.trim()) url.searchParams.set("title", title.trim());

  const execute = () =>
    fetch(url.toString(), {
      method: "GET",
      credentials: "include",
    });

  let response = await execute();
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed === "ok") response = await execute();
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiResponse<unknown> | null;
    throw new Error(body?.message || "استخراج فایل ناموفق بود.");
  }

  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const filename = disposition.match(/filename="([^"]+)"/)?.[1] ?? "category-export.xlsx";
  const downloadUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  window.URL.revokeObjectURL(downloadUrl);
  document.body.removeChild(anchor);
};

export const AdminCategoryExportPage = () => {
  const { data: profile } = useProfile();
  const [categoryId, setCategoryId] = useState("");
  const [exportType, setExportType] = useState<"" | ExportType>("");
  const [title, setTitle] = useState("");
  const [pending, setPending] = useState(false);

  const categoriesQuery = useQuery({
    queryKey: ["admin", "category-exports", "categories"],
    queryFn: async () => {
      const response = await adminApi.get<ExportCategory[]>("category-exports/categories");
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const typeOptions = useMemo(() => {
    const role = profile?.role;
    const grants = profile?.permissions;
    const can = (permission: AdminPermission) => userHasPermission(role, grants, permission);
    const options: Array<{ value: ExportType; label: string }> = [];
    if (can("classified-listings")) options.push({ value: "AD", label: "فقط آگهی‌ها" });
    if (can("owner-products")) options.push({ value: "PRODUCT", label: "فقط محصولات" });
    if (can("classified-listings") && can("owner-products")) options.push({ value: "ALL", label: "هر دو" });
    return options;
  }, [profile?.permissions, profile?.role]);

  const categories = categoriesQuery.data ?? [];
  const categoriesById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  const visibleCategories = useMemo(() => {
    if (exportType === "") return [];
    const domains = new Set(domainsForType(exportType));
    return categories
      .filter((category) => domains.has(category.domain))
      .map((category) => ({
        id: category.id,
        label:
          exportType === "ALL"
            ? `${categoryPath(category, categoriesById)} — ${DOMAIN_LABEL[category.domain] ?? category.domain}`
            : categoryPath(category, categoriesById),
      }))
      .sort((left, right) => left.label.localeCompare(right.label, "fa"));
  }, [categories, categoriesById, exportType]);

  const canExport = categoryId !== "" && exportType !== "" && !pending;

  const exportFile = async () => {
    if (!canExport) return;
    setPending(true);
    try {
      await downloadCategoryExport(Number(categoryId), exportType, title);
      toast.success("فایل اکسل دانلود شد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "استخراج فایل ناموفق بود.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="شماره‌های تماس"
        description="اول نوع را انتخاب کنید، بعد دسته‌بندی. اگر عنوان را بنویسید، فایل فقط آگهی‌ها یا محصولاتی را می‌دهد که عنوانشان شامل همان متن است."
      />

      <Card>
        <CardContent className="grid max-w-xl gap-4 pt-6">
          <div className="space-y-2">
            <Label htmlFor="category-export-type">۱. نوع</Label>
            <select
              id="category-export-type"
              className={nativeSelectClassName}
              value={exportType}
              onChange={(event) => {
                setExportType(event.target.value as "" | ExportType);
                setCategoryId("");
              }}
            >
              <option value="">انتخاب نوع</option>
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-export-category">۲. دسته‌بندی</Label>
            <select
              id="category-export-category"
              className={nativeSelectClassName}
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              disabled={exportType === "" || categoriesQuery.isLoading || categoriesQuery.isError}
            >
              <option value="">{exportType === "" ? "اول نوع را انتخاب کنید" : "انتخاب دسته‌بندی"}</option>
              {visibleCategories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.label}
                </option>
              ))}
            </select>
            {categoriesQuery.isLoading ? <p className="text-xs text-muted-foreground">در حال دریافت دسته‌ها...</p> : null}
            {categoriesQuery.isError ? (
              <p className="text-xs text-destructive">دریافت دسته‌بندی‌ها ناموفق بود.</p>
            ) : null}
            {exportType !== "" && categoriesQuery.isSuccess ? (
              <p className="text-xs text-muted-foreground">
                {visibleCategories.length.toLocaleString("fa-IR")} دسته‌بندی برای این نوع
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-export-title">۳. جستجو در عنوان</Label>
            <Input
              id="category-export-title"
              value={title}
              placeholder="مثلاً برنج"
              maxLength={100}
              onChange={(event) => setTitle(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">خالی بگذارید تا همه عنوان‌های این دسته بیاید.</p>
          </div>

          <div>
            <Button type="button" disabled={!canExport} onClick={() => void exportFile()}>
              <Download />
              {pending ? "در حال ساخت فایل..." : "۴. دانلود اکسل"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
