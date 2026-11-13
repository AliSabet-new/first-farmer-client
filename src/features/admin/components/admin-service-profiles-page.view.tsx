"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { BadgeCheck, Loader2, Power, Trash2, Wrench } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  PAGE_SIZE,
} from "@/features/admin/utils/admin-format.utils";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { cn } from "@/lib/utils";

type AdminServiceProfileRow = {
  id: number;
  slug: string;
  name: string;
  status: "ACTIVE" | "INACTIVE" | string;
  statusReason?: string | null;
  trustLevel?: number | null;
  categories?: string[];
  contactPhone?: string | null;
  ownerPhone?: string | null;
  ownerName?: string | null;
};

const STATUS_OPTIONS = [
  { value: "", label: "همه وضعیت‌ها" },
  { value: "ACTIVE", label: "فعال" },
  { value: "INACTIVE", label: "غیرفعال" },
];

export const AdminServiceProfilesPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, close, mode, recordId } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [reasonDraft, setReasonDraft] = useState("");
  const [deleteReason, setDeleteReason] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    setReasonDraft("");
    setDeleteReason("");
    setConfirmDelete(false);
  }, [recordId]);

  const listQuery = useQuery({
    queryKey: [
      "admin",
      "service-profiles",
      pageIndex,
      debouncedSearch,
      statusFilter,
    ],
    queryFn: async () => {
      const response = await adminApi.list<AdminServiceProfileRow>(
        "service-profiles",
        {
          page: pageIndex,
          limit: PAGE_SIZE,
          search: debouncedSearch || undefined,
          status: statusFilter || undefined,
        },
      );
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "service-profiles", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<AdminServiceProfileRow>(
        "service-profiles",
        recordId!,
      );
      return response.data;
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      reason,
    }: {
      id: number;
      status: "ACTIVE" | "INACTIVE";
      reason?: string;
    }) =>
      adminApi.post<
        AdminServiceProfileRow,
        { status: "ACTIVE" | "INACTIVE"; reason?: string }
      >(`service-profiles/${id}/status`, { status, reason }),
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.status === "ACTIVE" ? "پروفایل فعال شد" : "پروفایل غیرفعال شد",
      );
      setReasonDraft("");
      await queryClient.invalidateQueries({
        queryKey: ["admin", "service-profiles"],
      });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const softDeleteMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) =>
      adminApi.post<{ id: number; deleted: true }, { reason: string }>(
        `service-profiles/${id}/soft-delete`,
        { reason },
      ),
    onSuccess: async () => {
      toast.success("خدمات‌دهنده حذف شد؛ متقاضی می‌تواند دوباره درخواست بدهد");
      setDeleteReason("");
      setConfirmDelete(false);
      close();
      await queryClient.invalidateQueries({
        queryKey: ["admin", "service-profiles"],
      });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const columns = useMemo<ColumnDef<AdminServiceProfileRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "نام",
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate font-semibold">{row.original.name}</p>
            <p className="truncate text-xs text-muted-foreground" dir="ltr">
              {row.original.ownerPhone ?? row.original.contactPhone ?? "—"}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "categories",
        header: "دسته‌ها",
        cell: ({ row }) => (row.original.categories ?? []).join("، ") || "—",
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => (
          <BusinessStatusBadge status={row.original.status} size="md" />
        ),
      },
      {
        accessorKey: "trustLevel",
        header: "درخواست‌ها",
        cell: ({ row }) =>
          (row.original.trustLevel ?? 1) >= 2 ? (
            <span className="text-xs font-semibold text-emerald-700">باز</span>
          ) : (
            <span className="text-xs font-semibold text-amber-700">قفل</span>
          ),
      },
    ],
    [],
  );

  const verifyMutation = useMutation({
    mutationFn: async ({
      id,
      trustLevel,
    }: {
      id: number;
      trustLevel: 1 | 2;
    }) =>
      adminApi.patch(`service-trust-verifications/service/${id}/level`, {
        trustLevel,
      }),
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.trustLevel >= 2
          ? "خدمات‌دهنده تأیید شد و درخواست‌ها باز شد"
          : "تأیید برداشته شد و درخواست‌ها قفل شد",
      );
      await queryClient.invalidateQueries({
        queryKey: ["admin", "service-profiles"],
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "تغییر تأیید انجام نشد");
    },
  });

  const detail = detailQuery.data;
  const isLive = detail?.status === "ACTIVE";
  const busy =
    statusMutation.isPending ||
    softDeleteMutation.isPending ||
    verifyMutation.isPending;
  const reasonReady = reasonDraft.trim().length >= 10;
  const deleteReasonReady = deleteReason.trim().length >= 10;

  return (
    <div className="space-y-6" dir="rtl">
      <AdminPageHeader
        title="پروفایل خدمات‌دهندگان"
        description="فعال / غیرفعال، تأیید برای باز شدن درخواست‌ها، یا حذف خدمات‌دهنده"
      />

      <AdminSelectField
        label="فیلتر وضعیت"
        value={statusFilter || null}
        onChange={(value) => setStatusFilter(value ?? "")}
        options={STATUS_OPTIONS}
      />

      <DataTable
        data={listQuery.data?.data ?? []}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو نام، تلفن، اسلاگ…",
            mode: "server",
            value: search,
            onChange: setSearch,
          },
          pagination: {
            mode: "server",
            pageSize: PAGE_SIZE,
            pageIndex,
            pageCount: listQuery.data?.pagination?.totalPages ?? 0,
            totalItems: listQuery.data?.pagination?.total ?? 0,
            hasNextPage: listQuery.data?.pagination?.hasNextPage ?? false,
            hasPreviousPage: listQuery.data?.pagination?.hasPreviousPage ?? false,
            onPageChange: setPageIndex,
          },
          onRowClick: (row) => {
            if (typeof row.id === "number") openEdit(row.id);
          },
          emptyState: {
            icon: Wrench,
            title: "پروفایلی نیست",
            description: "با این فیلتر خدمات‌دهنده‌ای پیدا نشد.",
          },
        }}
      />

      <AdminDetailSheet
        title="مدیریت پروفایل خدمات"
        description={detail?.name}
        isLoading={detailQuery.isLoading}
      >
        {detail ? (
          <div className="space-y-5 text-sm" dir="rtl">
            <section className="rounded-xl border p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold">{detail.name}</p>
                <BusinessStatusBadge status={detail.status} size="md" />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {detail.ownerName ? `${detail.ownerName} · ` : ""}
                <span dir="ltr">
                  {detail.ownerPhone ?? detail.contactPhone ?? "—"}
                </span>
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {(detail.categories ?? []).join("، ") || "بدون دسته"}
              </p>
            </section>

            <section
              className={cn(
                "rounded-xl border p-4",
                (detail.trustLevel ?? 1) >= 2
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-amber-200 bg-amber-50/60",
              )}
            >
              <p className="text-[13px] font-semibold text-slate-900">
                {(detail.trustLevel ?? 1) >= 2
                  ? "درخواست‌های خدمات برای این حساب باز است."
                  : "درخواست‌ها قفل است. بدون تأیید ادمین، مالک نمی‌تواند درخواست ببیند یا پیشنهاد بدهد."}
              </p>
              <Button
                type="button"
                className="mt-3 w-full"
                variant={(detail.trustLevel ?? 1) >= 2 ? "outline" : "default"}
                disabled={busy}
                onClick={() =>
                  verifyMutation.mutate({
                    id: detail.id,
                    trustLevel: (detail.trustLevel ?? 1) >= 2 ? 1 : 2,
                  })
                }
              >
                {verifyMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <BadgeCheck className="size-4" />
                )}
                {(detail.trustLevel ?? 1) >= 2
                  ? "برداشتن تأیید و قفل درخواست‌ها"
                  : "تأیید و باز کردن درخواست‌ها"}
              </Button>
            </section>

            <section
              className={cn(
                "rounded-xl border p-4",
                isLive
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-amber-200 bg-amber-50/60",
              )}
            >
              <p className="text-[13px] font-semibold text-slate-900">
                {isLive
                  ? "در لیست و نقشه عمومی دیده می‌شود و می‌تواند پیشنهاد بدهد."
                  : "از لیست/نقشه مخفی است؛ درخواست‌ها، تقویم و پیشنهاد برای مالک قفل می‌شود."}
              </p>
              {!isLive && detail.statusReason ? (
                <p className="mt-2 rounded-lg bg-white/80 px-3 py-2 text-[12px] leading-6 text-amber-950">
                  دلیل ثبت‌شده: {detail.statusReason}
                </p>
              ) : null}
              {isLive ? (
                <div className="mt-3 space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    دلیل غیرفعال‌سازی (الزامی)
                  </label>
                  <Textarea
                    value={reasonDraft}
                    onChange={(e) => setReasonDraft(e.target.value)}
                    placeholder="مثلاً تخلف، مدارک ناقص، درخواست کاربر…"
                    className="min-h-[88px] resize-none bg-white text-[13px]"
                    maxLength={2000}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    حداقل ۱۰ نویسه
                    {reasonDraft.trim().length > 0
                      ? ` — ${reasonDraft.trim().length.toLocaleString("fa-IR")}`
                      : ""}
                  </p>
                </div>
              ) : null}
              <Button
                type="button"
                className="mt-3 w-full"
                variant={isLive ? "destructive" : "default"}
                disabled={busy || (isLive && !reasonReady)}
                onClick={() =>
                  statusMutation.mutate({
                    id: detail.id,
                    status: isLive ? "INACTIVE" : "ACTIVE",
                    reason: isLive ? reasonDraft.trim() : undefined,
                  })
                }
              >
                {statusMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Power className="size-4" />
                )}
                {isLive ? "غیرفعال کردن پروفایل" : "فعال کردن پروفایل"}
              </Button>
            </section>

            <section className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
              <p className="text-[13px] font-semibold text-rose-950">
                حذف خدمات‌دهنده (حذف نرم)
              </p>
              <p className="mt-1 text-[11px] leading-5 text-rose-900/80">
                پروفایل و پیشنهادهای خدمات حذف نرم می‌شوند و درخواست‌های باز رد می‌شوند.
                مالک می‌تواند از اول دوباره درخواست عضویت بدهد.
              </p>
              {!confirmDelete ? (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3 w-full border-rose-300 text-rose-800 hover:bg-rose-100"
                  disabled={busy}
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="size-4" />
                  حذف خدمات‌دهنده…
                </Button>
              ) : (
                <div className="mt-3 space-y-2">
                  <Textarea
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    placeholder="دلیل حذف (الزامی) — برای مالک ارسال می‌شود…"
                    className="min-h-[88px] resize-none bg-white text-[13px]"
                    maxLength={2000}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    حداقل ۱۰ نویسه
                    {deleteReason.trim().length > 0
                      ? ` — ${deleteReason.trim().length.toLocaleString("fa-IR")}`
                      : ""}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="destructive"
                      className="h-9 gap-1.5"
                      disabled={busy || !deleteReasonReady}
                      onClick={() =>
                        softDeleteMutation.mutate({
                          id: detail.id,
                          reason: deleteReason.trim(),
                        })
                      }
                    >
                      {softDeleteMutation.isPending ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                      تأیید حذف خدمات‌دهنده
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-9"
                      disabled={busy}
                      onClick={() => {
                        setConfirmDelete(false);
                        setDeleteReason("");
                      }}
                    >
                      انصراف
                    </Button>
                  </div>
                </div>
              )}
            </section>
          </div>
        ) : null}
      </AdminDetailSheet>
    </div>
  );
};
