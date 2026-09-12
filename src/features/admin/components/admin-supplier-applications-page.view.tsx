"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Building2, Plus } from "lucide-react";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE } from "@/features/admin/utils/admin-format.utils";
import {
  ADMIN_MEMBERSHIP_KIND_LABELS,
  ADMIN_MEMBERSHIP_PAGE_COPY,
  adminMembershipDetailPath,
  adminMembershipNewPath,
  type AdminMembershipKind,
} from "@/features/admin/utils/admin-membership-kind";
import type { SupplierApplication } from "@/features/businesses/types";
import {
  SUPPLIER_APPLICATION_STATUS_LABELS,
  labelSupplierRole,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { formatCatalogSlugLabel } from "@/features/businesses/utils/catalog-slug-label.utils";
import { SERVICE_CATEGORY_CONFIG } from "@/features/service-providers/service-category.registry";
import { asStringList } from "@/lib/as-string-list";

const STATUS_OPTIONS = [
  { value: "", label: "همه" },
  ...Object.entries(SUPPLIER_APPLICATION_STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

const asKindPayload = (value: unknown): Record<string, unknown> | null => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }
  return null;
};

const serviceCategoriesLabel = (row: SupplierApplication) => {
  const payload = asKindPayload(row.kindPayload);
  const categories = asStringList(row.kindPayload?.categories ?? payload?.categories);
  if (categories.length === 0) return "—";
  return categories
    .map((id) =>
      id in SERVICE_CATEGORY_CONFIG
        ? SERVICE_CATEGORY_CONFIG[id as keyof typeof SERVICE_CATEGORY_CONFIG].shortLabelFa
        : id,
    )
    .join("، ");
};

const applicationLocationLabel = (row: SupplierApplication) =>
  [row.provinceName, row.cityName].filter(Boolean).join("، ") || "—";

const goodsActivityLabel = (row: SupplierApplication) => {
  const payload = asKindPayload(row.kindPayload);
  const roles = asStringList(row.supplierRoles ?? row.kindPayload?.roles ?? payload?.roles);
  const categories = asStringList(
    row.kindPayload?.activityCategories ?? payload?.activityCategories,
  );

  const roleText =
    roles.length > 0 ? roles.map((role) => labelSupplierRole(role)).join("، ") : null;
  const categoryText =
    categories.length > 0
      ? categories.map((item) => formatCatalogSlugLabel(item) ?? item).join("، ")
      : null;

  if (!roleText && !categoryText) return "—";
  if (roleText && categoryText) return `${roleText} · ${categoryText}`;
  return roleText ?? categoryText ?? "—";
};

type AdminSupplierApplicationsPageProps = {
  kind: AdminMembershipKind;
};

export const AdminSupplierApplicationsPage = ({
  kind,
}: AdminSupplierApplicationsPageProps) => {
  const router = useRouter();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const copy = ADMIN_MEMBERSHIP_PAGE_COPY[kind];

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter, kind]);

  const listQuery = useQuery({
    queryKey: [
      "admin",
      "supplier-applications",
      kind,
      pageIndex,
      debouncedSearch,
      statusFilter,
    ],
    queryFn: async () => {
      const resource =
        kind === "SERVICE" ? "service-applications" : "business-applications";
      const response = await adminApi.list<SupplierApplication>(resource, {
        page: pageIndex,
        limit: PAGE_SIZE,
        status: statusFilter || undefined,
        ...(kind === "SERVICE" ? {} : { kind }),
        search: debouncedSearch || undefined,
      });
      return response.data;
    },
  });

  const columns = useMemo<ColumnDef<SupplierApplication>[]>(
    () => [
      { accessorKey: "id", header: "شناسه" },
      { accessorKey: "displayName", header: "متقاضی" },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminApprovalBadge status={row.original.status} />,
      },
      {
        id: "location",
        header: "محل",
        cell: ({ row }) => applicationLocationLabel(row.original),
      },
      ...(kind === "SERVICE"
        ? [
            {
              id: "categories",
              header: "دسته خدمات",
              cell: ({ row }: { row: { original: SupplierApplication } }) =>
                serviceCategoriesLabel(row.original),
            } satisfies ColumnDef<SupplierApplication>,
          ]
        : [
            {
              id: "activity",
              header: "نقش / دسته",
              cell: ({ row }: { row: { original: SupplierApplication } }) => (
                <span className="line-clamp-2 max-w-[220px] text-sm">
                  {goodsActivityLabel(row.original)}
                </span>
              ),
            } satisfies ColumnDef<SupplierApplication>,
          ]),
      { accessorKey: "contactPhone", header: "تماس" },
      {
        accessorKey: "createdAt",
        header: "تاریخ",
        cell: ({ row }) =>
          row.original.createdAt
            ? new Date(row.original.createdAt).toLocaleDateString("fa-IR")
            : "—",
      },
    ],
    [kind],
  );

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title={copy.title}
        description={copy.description}
        action={
          <Button
            type="button"
            onClick={() => router.push(adminMembershipNewPath(kind))}
          >
            <Plus className="size-4" />
            ثبت با شماره
          </Button>
        }
      />

      <div className="max-w-sm">
        <AdminSelectField
          label="فیلتر وضعیت"
          value={statusFilter || null}
          onChange={(value) => setStatusFilter(value ?? "")}
          options={STATUS_OPTIONS}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو در نام یا تماس",
            mode: "server",
            value: search,
            onChange: setSearch,
          },
          pagination: {
            mode: "server",
            pageSize: PAGE_SIZE,
            pageIndex,
            pageCount: pagination?.totalPages ?? 0,
            totalItems: pagination?.total ?? 0,
            hasNextPage: pagination?.hasNextPage ?? false,
            hasPreviousPage: pagination?.hasPreviousPage ?? false,
            onPageChange: setPageIndex,
          },
          onRowClick: (row) => {
            if (typeof row.id === "number") {
              router.push(adminMembershipDetailPath(kind, row.id));
            }
          },
          emptyState: {
            icon: Building2,
            title: "درخواستی یافت نشد",
            description: copy.empty,
          },
        }}
      />

      <p className="text-xs text-muted-foreground">
        نوع: {ADMIN_MEMBERSHIP_KIND_LABELS[kind]} — برای جزئیات و ویرایش روی ردیف کلیک کنید.
      </p>
    </section>
  );
};
