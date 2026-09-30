"use client";

import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Lock } from "lucide-react";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { useBillingHolds, useResolveBillingHold, type BillingHold } from "@/features/admin/billing/api/use-admin-billing.api";
import { HOLD_REASON_LABELS, HOLD_STATUS_LABELS, labelOf, personName, toman } from "@/features/admin/billing/billing-labels";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";
import { useDebounce } from "@/hooks/use-debounce";

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(HOLD_STATUS_LABELS).map(([value, label]) => ({ value, label })),
];

export const AdminBillingHoldsPage = () => {
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const debounced = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const { data, isLoading } = useBillingHolds({
    page: pageIndex,
    limit: PAGE_SIZE,
    search: debounced || undefined,
    status: status || undefined,
  });
  const resolve = useResolveBillingHold();
  const rows = data?.data ?? [];
  const pagination = data?.pagination;

  const columns = useMemo<ColumnDef<BillingHold>[]>(
    () => [
      { id: "user", header: "کاربر", cell: ({ row }) => personName(row.original) },
      { accessorKey: "userPhone", header: "موبایل", cell: ({ row }) => <span dir="ltr">{row.original.userPhone}</span> },
      { id: "reason", header: "دلیل", cell: ({ row }) => labelOf(HOLD_REASON_LABELS, row.original.reason) },
      { id: "amount", header: "مبلغ", cell: ({ row }) => toman(row.original.amount) },
      { id: "status", header: "وضعیت", cell: ({ row }) => labelOf(HOLD_STATUS_LABELS, row.original.status) },
      { id: "ref", header: "مرجع", cell: ({ row }) => row.original.referenceId || "—" },
      { id: "date", header: "تاریخ", cell: ({ row }) => toPersianDate(row.original.createdAt) },
      {
        id: "actions",
        header: "عملیات",
        cell: ({ row }) =>
          row.original.status === "ACTIVE" ? (
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={resolve.isPending}
                onClick={(event) => {
                  event.stopPropagation();
                  if (!window.confirm("وجه به موجودی نقد کاربر برگردد؟")) return;
                  resolve.mutate({ id: row.original.id, action: "release" });
                }}
              >
                آزادسازی
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={resolve.isPending}
                onClick={(event) => {
                  event.stopPropagation();
                  if (!window.confirm("این وجه ضبط شود و به موجودی برنگردد؟")) return;
                  resolve.mutate({ id: row.original.id, action: "forfeit" });
                }}
              >
                ضبط
              </Button>
            </div>
          ) : (
            "—"
          ),
      },
    ],
    [resolve],
  );

  return (
    <section className="space-y-4">
      <AdminPageHeader title="وجوه بلوکه" description="امانت قراردادها. آزادسازی پول را به موجودی برمی‌گرداند؛ ضبط آن را مصرف می‌کند." />
      <AdminSelectField label="وضعیت" value={status || null} onChange={(value) => { setStatus(value ?? ""); setPageIndex(0); }} options={statusOptions} />
      <DataTable
        data={rows}
        isLoading={isLoading}
        config={{
          columns,
          search: { placeholder: "موبایل یا مرجع...", mode: "server", value: search, onChange: (value) => { setSearch(value); setPageIndex(0); } },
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
          emptyState: { icon: Lock, title: "وجه بلوکه‌ای نیست", description: "فیلتر را عوض کنید." },
        }}
      />
    </section>
  );
};
