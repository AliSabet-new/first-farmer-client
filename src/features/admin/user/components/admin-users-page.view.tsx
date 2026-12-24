"use client";

import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Ban, BadgeCheck, Users } from "lucide-react";

import { DataTable } from "@/components/table";
import { Badge } from "@/components/ui/badge";
import { useDebounce } from "@/hooks/use-debounce";
import { useAdminUsers } from "@/features/admin/user/api/use-admin-users.api";
import { AdminUserDetailSheet } from "@/features/admin/user/components/admin-user-detail-sheet.view";
import { AdminAddButton } from "@/features/admin/components/admin-add-button";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE } from "@/features/admin/utils/admin-format.utils";
import { ENTRY_CHANNEL_LABELS, ROLE_LABELS, labelOf } from "@/features/admin/utils/admin-labels.utils";
import { profileDisplayName } from "@/features/profile/profile.utils";

export const AdminUsersPage = () => {
  const { openCreate, openEdit } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  const { data, isLoading } = useAdminUsers({
    page: pageIndex,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
  });

  const rows = data?.data ?? [];
  const pagination = data?.pagination;

  const columns = useMemo<ColumnDef<(typeof rows)[number]>[]>(
    () => [
      {
        accessorKey: "name",
        header: "نام",
        cell: ({ row }) => profileDisplayName(row.original),
      },
      { accessorKey: "phone", header: "موبایل", cell: ({ row }) => <span dir="ltr">{row.original.phone}</span> },
      {
        accessorKey: "lastEntryChannel",
        header: "ورود",
        cell: ({ row }) => labelOf(ENTRY_CHANNEL_LABELS, row.original.lastEntryChannel),
      },
      {
        accessorKey: "role",
        header: "نقش",
        cell: ({ row }) => (
          <Badge variant="secondary">{labelOf(ROLE_LABELS, row.original.role)}</Badge>
        ),
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminEntityBadge status={row.original.status} />,
      },
      {
        id: "flags",
        header: "برچسب‌ها",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.isVerified ? (
              <Badge variant="outline" className="gap-1 text-[10px]">
                <BadgeCheck className="size-3" />
                تأیید
              </Badge>
            ) : null}
            {row.original.isBanned ? (
              <Badge variant="outline" className="gap-1 border-rose-200 bg-rose-50 text-[10px] text-rose-700">
                <Ban className="size-3" />
                مسدود
              </Badge>
            ) : null}
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="مدیریت کاربران"
        description="افزودن، ویرایش، مسدودسازی، کیف پول و ورود پشتیبانی بدون پیامک"
        action={<AdminAddButton label="افزودن کاربر" onClick={openCreate} />}
      />

      <DataTable
        data={rows}
        isLoading={isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو نام، موبایل، ایمیل یا شناسه...",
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
          onRowClick: (row) => openEdit(row.id),
          emptyState: { icon: Users, title: "کاربری یافت نشد", description: "فیلترها را تغییر دهید." },
        }}
      />

      <AdminUserDetailSheet />
    </section>
  );
};
