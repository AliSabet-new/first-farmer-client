"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Building2, Loader2, Power } from "lucide-react";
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

type AdminBusinessRow = {
  id: number;
  slug: string;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | string;
  statusReason?: string | null;
  name: string;
  contactPhone?: string | null;
  trustLevel?: number | null;
  ownerPhone?: string | null;
  ownerName?: string | null;
  kinds?: string[];
};

const STATUS_OPTIONS = [
  { value: "", label: "همه وضعیت‌ها" },
  { value: "ACTIVE", label: "فعال" },
  { value: "SUSPENDED", label: "غیرفعال (ادمین)" },
  { value: "INACTIVE", label: "غیرفعال" },
];

const KIND_LABELS: Record<string, string> = {
  PRODUCT: "محصول",
  INPUTS: "نهاده",
  EQUIPMENT: "تجهیزات",
};

export const AdminBusinessesPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, mode, recordId } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [reasonDraft, setReasonDraft] = useState("");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    setReasonDraft("");
  }, [recordId]);

  const listQuery = useQuery({
    queryKey: ["admin", "businesses", pageIndex, debouncedSearch, statusFilter],
    queryFn: async () => {
      const response = await adminApi.list<AdminBusinessRow>("businesses", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "businesses", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<AdminBusinessRow & Record<string, unknown>>(
        "businesses",
        recordId!,
      );
      return response.data;
    },
  });

  const suspendMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      reason,
    }: {
      id: number;
      status: "ACTIVE" | "SUSPENDED";
      reason?: string;
    }) =>
      adminApi.post<
        AdminBusinessRow,
        { status: "ACTIVE" | "SUSPENDED"; reason?: string }
      >(`businesses/${id}/suspend`, { status, reason }),
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.status === "ACTIVE" ? "پروفایل فعال شد" : "پروفایل غیرفعال شد",
      );
      setReasonDraft("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const columns = useMemo<ColumnDef<AdminBusinessRow>[]>(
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
        accessorKey: "kinds",
        header: "فعالیت",
        cell: ({ row }) =>
          (row.original.kinds ?? [])
            .map((k) => KIND_LABELS[k] ?? k)
            .join("، ") || "—",
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => (
          <BusinessStatusBadge status={row.original.status} size="md" />
        ),
      },
    ],
    [],
  );

  const detail = detailQuery.data;
  const isLive = detail?.status === "ACTIVE";
  const busy = suspendMutation.isPending;
  const reasonReady = reasonDraft.trim().length >= 10;

  return (
    <div className="space-y-6" dir="rtl">
      <AdminPageHeader
        title="پروفایل تأمین‌کنندگان"
        description="فعال / غیرفعال کردن پروفایل — غیرفعال یعنی حذف از لیست و نقشه عمومی"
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
            icon: Building2,
            title: "پروفایلی نیست",
            description: "با این فیلتر تأمین‌کننده‌ای پیدا نشد.",
          },
        }}
      />

      <AdminDetailSheet
        title="مدیریت پروفایل تأمین‌کننده"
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
                {(detail.kinds ?? [])
                  .map((k) => KIND_LABELS[k] ?? k)
                  .join("، ") || "بدون استک کالا"}
              </p>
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
                  ? "پروفایل در لیست و نقشه عمومی نمایش داده می‌شود."
                  : "پروفایل از لیست، نقشه و صفحه عمومی مخفی است. مدیریت مالک هم قفل می‌شود."}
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
                  suspendMutation.mutate({
                    id: detail.id,
                    status: isLive ? "SUSPENDED" : "ACTIVE",
                    reason: isLive ? reasonDraft.trim() : undefined,
                  })
                }
              >
                {busy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Power className="size-4" />
                )}
                {isLive ? "غیرفعال کردن پروفایل" : "فعال کردن پروفایل"}
              </Button>
            </section>
          </div>
        ) : null}
      </AdminDetailSheet>
    </div>
  );
};
