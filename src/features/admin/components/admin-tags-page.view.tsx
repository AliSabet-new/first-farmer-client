"use client";

import { useMemo } from "react";
import { type ColumnDef } from "@tanstack/react-table";

import { AdminResourceView } from "@/features/admin/components/admin-resource.view";
import { TagForm } from "@/features/admin/components/forms/tag-form.view";
import { toPersianDate } from "@/features/admin/utils/admin-format.utils";

const idColumn = (): ColumnDef<Record<string, unknown>> => ({
  accessorKey: "id",
  header: "شناسه",
  cell: ({ row }) => Number(row.original.id ?? 0).toLocaleString("fa-IR"),
});

const createdAtColumn = (): ColumnDef<Record<string, unknown>> => ({
  accessorKey: "createdAt",
  header: "تاریخ ایجاد",
  cell: ({ row }) => toPersianDate(row.original.createdAt as string),
});

export const AdminTagsPage = () => {
  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      idColumn(),
      { accessorKey: "name", header: "نام" },
      {
        accessorKey: "slug",
        header: "اسلاگ",
        cell: ({ row }) => (
          <span className="font-mono text-xs" dir="ltr">
            {String(row.original.slug ?? "—")}
          </span>
        ),
      },
      {
        accessorKey: "articleCount",
        header: "مقالات",
        cell: ({ row }) => Number(row.original.articleCount ?? 0).toLocaleString("fa-IR"),
      },
      {
        accessorKey: "videoCount",
        header: "ویدیوها",
        cell: ({ row }) => Number(row.original.videoCount ?? 0).toLocaleString("fa-IR"),
      },
      createdAtColumn(),
    ],
    [],
  );

  return (
    <AdminResourceView
      title="مدیریت برچسب‌ها"
      description="برچسب‌های مشترک برای مقالات و ویدیوهای کانال عمومی"
      resourcePath="tags"
      columns={columns}
      detailTitle="جزئیات برچسب"
      createLabel="افزودن برچسب"
      canCreate
      renderDetailInfo={(record) => (
        <p className="text-sm text-muted-foreground">
          مجموع استفاده: {Number(record.usageCount ?? 0).toLocaleString("fa-IR")} مورد
        </p>
      )}
      renderForm={({ mode, record, isPending, onSave }) => (
        <TagForm mode={mode} record={record} isPending={isPending} onSave={onSave} />
      )}
    />
  );
};
