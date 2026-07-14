"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Building2 } from "lucide-react";

import { DataTable } from "@/components/table";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE } from "@/features/admin/utils/admin-format.utils";
import type { BusinessProfile } from "@/features/businesses/types";

export const AdminBusinessesPage = () => {
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  const listQuery = useQuery({
    queryKey: ["admin", "businesses", pageIndex, debouncedSearch],
    queryFn: async () => {
      const response = await adminApi.list<BusinessProfile>("businesses", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
      });
      return response.data;
    },
  });

  const columns = useMemo<ColumnDef<BusinessProfile>[]>(
    () => [
      { accessorKey: "id", header: "شناسه" },
      { accessorKey: "name", header: "نام" },
      { accessorKey: "slug", header: "اسلاگ" },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminEntityBadge status={row.original.status} />,
      },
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
    [],
  );

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="کسب‌وکارها"
        description="مدیریت پروفایل‌های تأمین‌کننده فعال"
      />

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو در نام یا اسلاگ",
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
          enableRowClick: false,
          emptyState: {
            icon: Building2,
            title: "کسب‌وکاری یافت نشد",
            description: "هنوز پروفایل کسب‌وکاری ثبت نشده است.",
          },
        }}
      />
    </section>
  );
};
