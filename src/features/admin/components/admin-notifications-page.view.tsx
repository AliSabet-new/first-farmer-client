"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { adminApi } from "@/features/admin/api/admin.api";
import {
  AdminSelectField,
  NOTIFICATION_TYPE_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import { AdminResourceView } from "@/features/admin/components/admin-resource.view";
import { NotificationForm } from "@/features/admin/components/forms/notification-form.view";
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

export const AdminNotificationsPage = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [scopeFilter, setScopeFilter] = useState("");
  const [hardDelete, setHardDelete] = useState(true);

  const listParams = useMemo(
    () => ({
      status: statusFilter || undefined,
      type: typeFilter || undefined,
      scope: scopeFilter || undefined,
    }),
    [statusFilter, typeFilter, scopeFilter],
  );

  const bulkDeleteMutation = useMutation({
    mutationFn: async () =>
      adminApi.post<{ deleted?: number; hard?: boolean }, Record<string, unknown>>("notifications/bulk-delete", {
        readOnly: true,
        hard: hardDelete,
        status: statusFilter || undefined,
        type: typeFilter || undefined,
        scope: scopeFilter || undefined,
      }),
    onSuccess: async (response) => {
      const deleted = Number(response.data?.deleted ?? 0);
      toast.success(
        deleted > 0
          ? `${deleted.toLocaleString("fa-IR")} اعلان خوانده‌شده حذف شد.`
          : "اعلان خوانده‌شده‌ای برای حذف یافت نشد.",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "حذف گروهی ناموفق بود.");
    },
  });

  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      idColumn(),
      { accessorKey: "title", header: "عنوان" },
      { accessorKey: "type", header: "نوع" },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminEntityBadge status={String(row.original.status ?? "")} />,
      },
      {
        accessorKey: "userId",
        header: "مخاطب",
        cell: ({ row }) =>
          row.original.userId ? (
            <span className="text-xs">{Number(row.original.userId).toLocaleString("fa-IR")}</span>
          ) : (
            <span className="text-xs text-muted-foreground">عمومی</span>
          ),
      },
      createdAtColumn(),
    ],
    [],
  );

  return (
    <section className="space-y-4">
      <div className="rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid flex-1 gap-3 sm:grid-cols-3">
            <AdminSelectField
              label="وضعیت"
              value={statusFilter || null}
              onChange={(value) => setStatusFilter(value ?? "")}
              options={[
                { value: "", label: "همه" },
                { value: "UNREAD", label: "خوانده‌نشده" },
                { value: "READ", label: "خوانده‌شده" },
              ]}
            />
            <AdminSelectField
              label="نوع"
              value={typeFilter || null}
              onChange={(value) => setTypeFilter(value ?? "")}
              options={[{ value: "", label: "همه" }, ...NOTIFICATION_TYPE_OPTIONS]}
            />
            <AdminSelectField
              label="محدوده"
              value={scopeFilter || null}
              onChange={(value) => setScopeFilter(value ?? "")}
              options={[
                { value: "", label: "همه" },
                { value: "private", label: "کاربر خاص" },
                { value: "public", label: "عمومی" },
              ]}
            />
          </div>

          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-2">
              <Switch id="hard-delete" checked={hardDelete} onCheckedChange={setHardDelete} />
              <Label htmlFor="hard-delete" className="text-sm">
                حذف دائمی از پایگاه داده
              </Label>
            </div>
            <Button
              type="button"
              variant="destructive"
              className="gap-2"
              disabled={bulkDeleteMutation.isPending}
              onClick={() => bulkDeleteMutation.mutate()}
            >
              <Trash2 className="size-4" />
              حذف گروهی خوانده‌شده‌ها
            </Button>
          </div>
        </div>
      </div>

      <AdminResourceView
        title="مدیریت اعلان‌ها"
        description="ارسال، فیلتر، حذف تکی و حذف گروهی اعلان‌های خوانده‌شده"
        resourcePath="notifications"
        columns={columns}
        detailTitle="جزئیات اعلان"
        createLabel="افزودن اعلان"
        canCreate
        listParams={listParams}
        deleteParams={{ hard: hardDelete }}
        renderForm={({ mode, record, isPending, onSave }) => (
          <NotificationForm mode={mode} record={record} isPending={isPending} onSave={onSave} />
        )}
      />
    </section>
  );
};
